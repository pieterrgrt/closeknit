// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Accounts and sessions: the database side of signing in.
 *
 * Tokens are 32 random bytes, sent to the browser or by e-mail as base64url.
 * Only their SHA-256 is stored, so a copy of the database cannot be used to
 * sign in. Mail, cookies and rate limiting live in the web app.
 */

import { createHash, randomBytes } from 'node:crypto';
import { and, eq, ne, sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { withContext } from './context.ts';
import { sessions } from './schema.ts';

/** How long a session lasts after signing in. */
export const SESSION_DAYS = 30;

export function generateToken(): string {
	return randomBytes(32).toString('base64url');
}

export function hashToken(token: string): string {
	return createHash('sha256').update(token).digest('hex');
}

/** Trims and lower-cases an e-mail address; returns null if it is clearly not one. */
export function normalizeEmail(input: string): string | null {
	const email = input.trim().toLowerCase();
	// One plain address: no lists (`,` `;`), display names (`<` `>` `"`) or comments,
	// which a mail library would otherwise read as more recipients.
	if (
		email.length > 254 ||
		!/^[^\s@,;<>"()[\]\\]+@[^\s@,;<>"()[\]\\]+\.[^\s@,;<>"()[\]\\]+$/.test(email)
	)
		return null;
	return email;
}

/** Creates a single-use magic-link token for `email`, valid for 15 minutes. */
export async function createLoginToken(
	db: Db,
	email: string
): Promise<{ token: string; expiresAt: Date }> {
	const normalized = normalizeEmail(email);
	if (!normalized) throw new Error('Not an e-mail address');
	const token = generateToken();
	const rows = await db.execute<{ expires_at: string | Date }>(
		sql`select app.create_login_token(${hashToken(token)}, ${normalized}) as expires_at`
	);
	return { token, expiresAt: new Date(rows[0]!.expires_at) };
}

/**
 * Uses a magic-link token. Returns the user id (creating the user on first
 * login), or null if the token is unknown, already used or expired.
 */
export async function consumeLoginToken(db: Db, token: string): Promise<string | null> {
	const rows = await db.execute<{ user_id: string | null }>(
		sql`select app.consume_login_token(${hashToken(token)}) as user_id`
	);
	return rows[0]?.user_id ?? null;
}

/** Starts a session for a user who has just proved who they are. */
export async function createSession(
	db: Db,
	userId: string
): Promise<{ token: string; expiresAt: Date }> {
	const token = generateToken();
	const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
	await withContext(db, { userId }, (tx) =>
		tx.insert(sessions).values({ id: hashToken(token), userId, expiresAt })
	);
	return { token, expiresAt };
}

/** Returns the user id of a live session, or null. */
export async function getSessionUser(db: Db, token: string): Promise<string | null> {
	const rows = await db.execute<{ user_id: string | null }>(
		sql`select app.session_user(${hashToken(token)}) as user_id`
	);
	return rows[0]?.user_id ?? null;
}

/** Ends a session (signing out). Does nothing if the session is already gone. */
export async function deleteSession(db: Db, token: string): Promise<void> {
	const userId = await getSessionUser(db, token);
	if (!userId) return;
	await withContext(db, { userId }, (tx) =>
		tx.delete(sessions).where(and(eq(sessions.id, hashToken(token)), eq(sessions.userId, userId)))
	);
}

/** Ends every session of this user except the browser making the request. */
export async function deleteOtherSessions(
	db: Db,
	userId: string,
	currentToken: string
): Promise<void> {
	await withContext(db, { userId }, (tx) =>
		tx
			.delete(sessions)
			.where(and(eq(sessions.userId, userId), ne(sessions.id, hashToken(currentToken))))
	);
}
