// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	addPasskey,
	consumeLoginToken,
	createDb,
	createLoginToken,
	deletePasskey,
	listCredentialIds,
	listPasskeys,
	passkeyForLogin,
	passkeyUsed,
	schema,
	withContext,
	type Database
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { passkeys } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('passkeys', () => {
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

	async function newUser(email: string): Promise<string> {
		return (await consumeLoginToken(app.db, (await createLoginToken(app.db, email)).token))!;
	}

	const key = (credentialId: string, counter = 0) => ({
		credentialId,
		publicKey: 'cHVibGlj',
		counter,
		transports: ['internal', 'hybrid'],
		name: 'iPhone'
	});

	it('stores a passkey and finds it again for signing in', async () => {
		const userId = await newUser('pk-a@example.eu');
		await addPasskey(app.db, userId, key('cred-a'));

		const [listed] = await listPasskeys(app.db, userId);
		expect(listed?.name).toBe('iPhone');
		expect(listed?.lastUsedAt).toBeNull();
		expect(await listCredentialIds(app.db, userId)).toEqual([
			{ credentialId: 'cred-a', transports: ['internal', 'hybrid'] }
		]);

		expect(await passkeyForLogin(app.db, 'cred-a')).toEqual({
			userId,
			publicKey: 'cHVibGlj',
			counter: 0,
			transports: ['internal', 'hybrid']
		});
		expect(await passkeyForLogin(app.db, 'unknown')).toBeNull();
	});

	it('accepts a counter that goes up, or one that is always zero', async () => {
		const userId = await newUser('pk-b@example.eu');
		await addPasskey(app.db, userId, key('cred-counting', 5));
		expect(await passkeyUsed(app.db, 'cred-counting', 6)).toBe(userId);
		expect((await passkeyForLogin(app.db, 'cred-counting'))?.counter).toBe(6);
		expect((await listPasskeys(app.db, userId))[0]?.lastUsedAt).toBeInstanceOf(Date);

		await addPasskey(app.db, userId, key('cred-zero', 0));
		expect(await passkeyUsed(app.db, 'cred-zero', 0)).toBe(userId);
		expect(await passkeyUsed(app.db, 'cred-zero', 0)).toBe(userId);
	});

	it('refuses a counter that stays put or goes down, and unknown credentials', async () => {
		const userId = await newUser('pk-c@example.eu');
		await addPasskey(app.db, userId, key('cred-clone', 10));
		expect(await passkeyUsed(app.db, 'cred-clone', 10)).toBeNull();
		expect(await passkeyUsed(app.db, 'cred-clone', 3)).toBeNull();
		expect(await passkeyUsed(app.db, 'cred-clone', 0)).toBeNull();
		expect(await passkeyUsed(app.db, 'nope', 1)).toBeNull();
		expect((await passkeyForLogin(app.db, 'cred-clone'))?.counter).toBe(10);
	});

	it("keeps other users' passkeys out of reach", async () => {
		const a = await newUser('pk-d@example.eu');
		const b = await newUser('pk-e@example.eu');
		await addPasskey(app.db, b, key('cred-of-b'));
		const [bKey] = await listPasskeys(app.db, b);

		// No context: nothing visible.
		expect(await app.db.select().from(passkeys)).toEqual([]);

		// A sees and deletes nothing of B's, and cannot add a passkey to B's account.
		expect(await listPasskeys(app.db, a)).toEqual([]);
		await withContext(app.db, { userId: a }, async (tx) => {
			expect(await tx.select().from(passkeys).where(eq(passkeys.userId, b))).toEqual([]);
		});
		expect(await deletePasskey(app.db, a, bKey!.id)).toBe(false);
		await expect(
			withContext(app.db, { userId: a }, (tx) =>
				tx.insert(passkeys).values({ ...key('forged'), userId: b })
			)
		).rejects.toThrow();

		// Nobody, B included, can reset a counter directly.
		await expect(
			withContext(app.db, { userId: b }, (tx) =>
				tx.update(passkeys).set({ counter: 0 }).where(eq(passkeys.userId, b))
			)
		).rejects.toThrow();

		// The same credential cannot be registered twice.
		await expect(addPasskey(app.db, a, key('cred-of-b'))).rejects.toThrow();

		expect(await deletePasskey(app.db, b, bKey!.id)).toBe(true);
		expect(await passkeyForLogin(app.db, 'cred-of-b')).toBeNull();
	});

	it('removes passkeys together with the account', async () => {
		const userId = await newUser('pk-f@example.eu');
		await addPasskey(app.db, userId, key('cred-gone'));
		await owner.db.execute(sql`delete from users where id = ${userId}`);
		expect(await passkeyForLogin(app.db, 'cred-gone')).toBeNull();
	});
});
