// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	consumeLoginToken,
	createDb,
	createLoginToken,
	createSession,
	deleteOtherSessions,
	deleteSession,
	getSessionUser,
	hashToken,
	normalizeEmail,
	schema,
	withContext,
	type Database
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { users, sessions, loginTokens } = schema;

describe('normalizeEmail', () => {
	it('trims and lower-cases', () => {
		expect(normalizeEmail('  Anna@Example.EU ')).toBe('anna@example.eu');
	});

	it('refuses what is not an address', () => {
		expect(normalizeEmail('anna')).toBeNull();
		expect(normalizeEmail('anna@example')).toBeNull();
		expect(normalizeEmail('an na@example.eu')).toBeNull();
	});

	it('refuses more than one recipient or a display name', () => {
		for (const input of [
			'a@b.nl,c@d.nl',
			'a@b.nl;c@d.nl',
			'Anna <a@b.nl>',
			'"a"@b.nl',
			'a(x)@b.nl',
			'a@[127.0.0.1]'
		])
			expect(normalizeEmail(input), input).toBeNull();
		expect(normalizeEmail("O'Brien+closeknit@example.ie")).toBe("o'brien+closeknit@example.ie");
	});
});

describe.skipIf(!process.env.TEST_DATABASE_URL)('accounts and sessions', () => {
	let testDb: TestDatabase;
	let owner: Database;
	let app: Database;

	beforeAll(async () => {
		testDb = await setupTestDatabase();
		owner = createDb(testDb.ownerUrl, { max: 1 });
		app = createDb(testDb.appUrl, { max: 2 });
	});

	afterAll(async () => {
		await app?.close();
		await owner?.close();
		await testDb?.drop();
	});

	it('stores only the hash of a login token', async () => {
		const { token, expiresAt } = await createLoginToken(app.db, 'Hash@Example.EU');
		const minutes = (expiresAt.getTime() - Date.now()) / 60_000;
		expect(minutes).toBeGreaterThan(14);
		expect(minutes).toBeLessThanOrEqual(15);

		const [row] = await owner.db
			.select()
			.from(loginTokens)
			.where(eq(loginTokens.tokenHash, hashToken(token)));
		expect(row?.email).toBe('hash@example.eu');
		const all = await owner.db.select({ hash: loginTokens.tokenHash }).from(loginTokens);
		expect(all.some((r) => r.hash === token)).toBe(false);
	});

	it('creates the user on first login and reuses it after', async () => {
		const first = await createLoginToken(app.db, 'bea@example.eu');
		const userId = await consumeLoginToken(app.db, first.token);
		expect(userId).toMatch(/^[0-9a-f-]{36}$/);

		const second = await createLoginToken(app.db, 'BEA@example.eu');
		expect(await consumeLoginToken(app.db, second.token)).toBe(userId);
	});

	it('accepts a login token only once', async () => {
		const { token } = await createLoginToken(app.db, 'once@example.eu');
		expect(await consumeLoginToken(app.db, token)).not.toBeNull();
		expect(await consumeLoginToken(app.db, token)).toBeNull();
	});

	it('refuses unknown and expired login tokens', async () => {
		expect(await consumeLoginToken(app.db, 'made-up')).toBeNull();

		const { token } = await createLoginToken(app.db, 'late@example.eu');
		await owner.db
			.update(loginTokens)
			.set({ expiresAt: new Date(Date.now() - 1000) })
			.where(eq(loginTokens.tokenHash, hashToken(token)));
		expect(await consumeLoginToken(app.db, token)).toBeNull();
	});

	it('runs a session from sign-in to sign-out', async () => {
		const login = await createLoginToken(app.db, 'carla@example.eu');
		const userId = (await consumeLoginToken(app.db, login.token))!;

		const session = await createSession(app.db, userId);
		expect(await getSessionUser(app.db, session.token)).toBe(userId);
		expect(await getSessionUser(app.db, 'made-up')).toBeNull();

		await deleteSession(app.db, session.token);
		expect(await getSessionUser(app.db, session.token)).toBeNull();
	});

	it('ends other sessions without touching the current one or another user', async () => {
		const first = await createLoginToken(app.db, 'devices-a@example.eu');
		const userId = (await consumeLoginToken(app.db, first.token))!;
		const second = await createLoginToken(app.db, 'devices-b@example.eu');
		const otherUserId = (await consumeLoginToken(app.db, second.token))!;
		const current = await createSession(app.db, userId);
		const otherDevice = await createSession(app.db, userId);
		const otherUser = await createSession(app.db, otherUserId);

		await deleteOtherSessions(app.db, userId, current.token);

		expect(await getSessionUser(app.db, current.token)).toBe(userId);
		expect(await getSessionUser(app.db, otherDevice.token)).toBeNull();
		expect(await getSessionUser(app.db, otherUser.token)).toBe(otherUserId);
	});

	it('ignores expired sessions', async () => {
		const login = await createLoginToken(app.db, 'dirk@example.eu');
		const userId = (await consumeLoginToken(app.db, login.token))!;
		const session = await createSession(app.db, userId);
		await owner.db
			.update(sessions)
			.set({ expiresAt: new Date(Date.now() - 1000) })
			.where(eq(sessions.id, hashToken(session.token)));
		expect(await getSessionUser(app.db, session.token)).toBeNull();
	});

	it('keeps the app role away from tokens and other accounts', async () => {
		const a = (await consumeLoginToken(
			app.db,
			(await createLoginToken(app.db, 'a@example.eu')).token
		))!;
		const b = (await consumeLoginToken(
			app.db,
			(await createLoginToken(app.db, 'b@example.eu')).token
		))!;
		await createSession(app.db, b);

		// No context: nothing visible.
		expect(await app.db.select().from(users)).toEqual([]);
		expect(await app.db.select().from(sessions)).toEqual([]);
		expect(await app.db.select().from(loginTokens)).toEqual([]);

		// As user A: only A's own row, none of B's sessions, still no tokens.
		await withContext(app.db, { userId: a }, async (tx) => {
			const visible = await tx.select({ id: users.id }).from(users);
			expect(visible.map((r) => r.id)).toEqual([a]);
			expect(await tx.select().from(sessions).where(eq(sessions.userId, b))).toEqual([]);
			expect(await tx.select().from(loginTokens)).toEqual([]);
			const renamed = await tx
				.update(users)
				.set({ displayName: 'Taken over' })
				.where(eq(users.id, b))
				.returning();
			expect(renamed).toEqual([]);
		});

		// A can change the own profile, but not the e-mail address or extend a session.
		await withContext(app.db, { userId: a }, (tx) =>
			tx.update(users).set({ displayName: 'Anna' }).where(eq(users.id, a))
		);
		await expect(
			withContext(app.db, { userId: a }, (tx) =>
				tx.update(users).set({ email: 'victim@example.eu' }).where(eq(users.id, a))
			)
		).rejects.toThrow();
		await expect(
			withContext(app.db, { userId: a }, (tx) =>
				tx.update(sessions).set({ expiresAt: new Date(Date.now() + 1e12) })
			)
		).rejects.toThrow();

		// A cannot start a session for B or create users directly.
		await expect(
			withContext(app.db, { userId: a }, (tx) =>
				tx.insert(sessions).values({ id: 'forged', userId: b, expiresAt: new Date() })
			)
		).rejects.toThrow();
		await expect(
			withContext(app.db, { userId: a }, (tx) =>
				tx.insert(users).values({ email: 'new@example.eu' })
			)
		).rejects.toThrow();
		await expect(
			app.db.execute(
				sql`insert into login_tokens (token_hash, email, expires_at) values ('x', 'x@example.eu', now())`
			)
		).rejects.toThrow();
	});
});
