// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { createHash } from 'node:crypto';
import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	consumeLoginToken,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createPost,
	createReport,
	createSession,
	decideReport,
	getSessionUser,
	purgeExpired,
	redeemInvite,
	removeWithReason,
	schema,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

describe.skipIf(!process.env.TEST_DATABASE_URL)('retention', () => {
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

	async function newUser(name: string): Promise<string> {
		const { token } = await createLoginToken(app.db, `${name}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	it('deletes expired sessions and leaves live ones', async () => {
		const userId = await newUser('sessies');
		const old = await createSession(app.db, userId);
		const live = await createSession(app.db, userId);
		await owner.db
			.update(schema.sessions)
			.set({ expiresAt: sql`now() - interval '1 minute'` })
			.where(eq(schema.sessions.id, createHash('sha256').update(old.token).digest('hex')));

		expect(await purgeExpired(app.db)).toEqual({ sessions: 1, reports: 0 });
		expect(await getSessionUser(app.db, live.token)).toBe(userId);
		expect(await owner.db.select().from(schema.sessions)).toHaveLength(1);
		expect(await purgeExpired(app.db)).toEqual({ sessions: 0, reports: 0 });
	});

	it('deletes reports six months after the decision, never open ones', async () => {
		const userId = await newUser('eigenaar');
		const groupId = await createGroup(app.db, userId, {
			slug: 'bewaren',
			name: 'Bewaren',
			type: 'building',
			requireApproval: false,
			floors: []
		});
		const scope: GroupScope = { groupId, userId };
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const noor: GroupScope = { groupId, userId: await newUser('noor') };
		await redeemInvite(app.db, noor.userId, token, {
			displayName: 'Noor',
			unit: '3',
			subgroupId: null
		});
		const ids: string[] = [];
		for (const title of ['oud', 'net niet', 'open']) {
			const postId = await createPost(app.db, scope, { title, body: '', subgroupId: null });
			ids.push(await createReport(app.db, noor, { postId, commentId: null }, 'spam', ''));
		}
		const [old, recent, open] = ids as [string, string, string];
		for (const id of [old, recent]) {
			expect(await decideReport(app.db, scope, id, 'kept', 'Mag blijven')).toBe(true);
		}
		const { reports } = schema;
		const set = (id: string, values: object) =>
			owner.db.update(reports).set(values).where(eq(reports.id, id));
		await set(old, { decidedAt: sql`now() - interval '6 months'` });
		await set(recent, { decidedAt: sql`now() - interval '6 months' + interval '1 day'` });
		await set(open, { createdAt: sql`now() - interval '2 years'` });

		expect((await purgeExpired(app.db)).reports).toBe(1);
		const left = await owner.db.select({ id: reports.id }).from(reports);
		expect(left.map((r) => r.id).sort()).toEqual([recent, open].sort());
		// The reported messages themselves stay.
		expect(await owner.db.select().from(schema.posts)).toHaveLength(3);

		// The reasons for something removed without a report go after the same period.
		const { removals } = schema;
		for (const title of ['oud', 'net niet']) {
			const id = await createPost(app.db, noor, { title, body: '', subgroupId: null });
			expect(await removeWithReason(app.db, scope, 'post', id, title)).toBe(true);
		}
		await owner.db
			.update(removals)
			.set({ removedAt: sql`now() - interval '6 months'` })
			.where(eq(removals.reason, 'oud'));
		expect((await purgeExpired(app.db)).reports).toBe(1);
		expect((await owner.db.select().from(removals)).map((r) => r.reason)).toEqual(['net niet']);
	});
});
