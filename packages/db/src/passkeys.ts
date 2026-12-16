// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Passkeys: the database side. Checking WebAuthn signatures happens in the web
 * app; this module only stores credentials and looks them up.
 */

import { and, asc, eq, sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { withContext } from './context.ts';
import { passkeys } from './schema.ts';

export interface NewPasskey {
	credentialId: string;
	publicKey: string;
	counter: number;
	transports: string[];
	name: string;
}

export interface PasskeySummary {
	id: string;
	name: string;
	createdAt: Date;
	lastUsedAt: Date | null;
}

export interface LoginPasskey {
	userId: string;
	publicKey: string;
	counter: number;
	transports: string[];
}

/** The signed-in user's passkeys, oldest first. */
export async function listPasskeys(db: Db, userId: string): Promise<PasskeySummary[]> {
	return withContext(db, { userId }, (tx) =>
		tx
			.select({
				id: passkeys.id,
				name: passkeys.name,
				createdAt: passkeys.createdAt,
				lastUsedAt: passkeys.lastUsedAt
			})
			.from(passkeys)
			.where(eq(passkeys.userId, userId))
			.orderBy(asc(passkeys.createdAt))
	);
}

/** Credential ids of the user's passkeys, so a device is not registered twice. */
export async function listCredentialIds(
	db: Db,
	userId: string
): Promise<{ credentialId: string; transports: string[] }[]> {
	return withContext(db, { userId }, (tx) =>
		tx
			.select({ credentialId: passkeys.credentialId, transports: passkeys.transports })
			.from(passkeys)
			.where(eq(passkeys.userId, userId))
	);
}

/** Stores a verified new passkey for the signed-in user. */
export async function addPasskey(db: Db, userId: string, passkey: NewPasskey): Promise<void> {
	await withContext(db, { userId }, (tx) => tx.insert(passkeys).values({ ...passkey, userId }));
}

/** Removes one of the signed-in user's passkeys; false if there was none with that id. */
export async function deletePasskey(db: Db, userId: string, id: string): Promise<boolean> {
	const deleted = await withContext(db, { userId }, (tx) =>
		tx
			.delete(passkeys)
			.where(and(eq(passkeys.id, id), eq(passkeys.userId, userId)))
			.returning({ id: passkeys.id })
	);
	return deleted.length > 0;
}

/** Looks up a credential for signing in, or null if it is unknown. */
export async function passkeyForLogin(db: Db, credentialId: string): Promise<LoginPasskey | null> {
	const rows = await db.execute<{
		user_id: string;
		public_key: string;
		counter: string | number;
		transports: string[];
	}>(sql`select * from app.passkey_for_login(${credentialId})`);
	const row = rows[0];
	if (!row) return null;
	return {
		userId: row.user_id,
		publicKey: row.public_key,
		counter: Number(row.counter),
		transports: row.transports
	};
}

/**
 * Records a verified sign-in with the new signature counter. Returns the user id,
 * or null if the counter did not go up (a copied key or a replayed response).
 */
export async function passkeyUsed(
	db: Db,
	credentialId: string,
	counter: number
): Promise<string | null> {
	const rows = await db.execute<{ user_id: string | null }>(
		sql`select app.passkey_used(${credentialId}, ${counter}) as user_id`
	);
	return rows[0]?.user_id ?? null;
}
