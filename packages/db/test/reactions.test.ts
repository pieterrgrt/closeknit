// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	consumeLoginToken,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createPost,
	deleteMessage,
	deletePost,
	hasSqlState,
	listSubgroups,
	reactionsFor,
	redeemInvite,
	sendMessage,
	setReaction,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

describe.skipIf(!process.env.TEST_DATABASE_URL)('reactions', () => {
	let testDb: TestDatabase;
	let app: Database;
	let count = 0;

	beforeAll(async () => {
		testDb = await setupTestDatabase();
		app = createDb(testDb.appUrl, { max: 4 });
	});

	afterAll(async () => {
		await app?.close();
		await testDb?.drop();
	});

	async function newUser(): Promise<string> {
		const { token } = await createLoginToken(app.db, `reactie-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `reactie-${++count}`,
			name: `Reactie ${count}`,
			type: 'building',
			requireApproval: false,
			floors: ['Begane grond', '1e verdieping']
		});
		return { groupId, userId };
	}

	async function join(
		{ groupId, userId }: GroupScope,
		subgroupId: string | null = null
	): Promise<GroupScope> {
		const { token } = await createInvite(app.db, { groupId, userId }, { days: 7, maxUses: null });
		const member = await newUser();
		await redeemInvite(app.db, member, token, { displayName: 'Buur', unit: '4a', subgroupId });
		return { groupId, userId: member };
	}

	const post = (scope: GroupScope) =>
		createPost(app.db, scope, { title: 'Bericht', body: '', subgroupId: null });

	it('counts the reactions of a message and marks the own one', async () => {
		const scope = await newGroup();
		const buur = await join(scope);
		const id = await post(scope);

		expect(await setReaction(app.db, scope, 'post', id, 'thumb', true)).toBe(true);
		expect(await setReaction(app.db, buur, 'post', id, 'thumb', true)).toBe(true);
		expect(await setReaction(app.db, buur, 'post', id, 'heart', true)).toBe(true);

		const mine = (await reactionsFor(app.db, scope, 'post', [id])).get(id)!;
		expect(mine.counts).toEqual({ thumb: 2, heart: 1 });
		expect(mine.mine).toEqual({ thumb: true, heart: false });
		const theirs = (await reactionsFor(app.db, buur, 'post', [id])).get(id)!;
		expect(theirs.mine).toEqual({ thumb: true, heart: true });
	});

	it('takes the reaction away with a second tap, and a repeat does not count twice', async () => {
		const scope = await newGroup();
		const id = await sendMessage(app.db, scope, null, 'Hallo');

		await setReaction(app.db, scope, 'message', id, 'heart', true);
		await setReaction(app.db, scope, 'message', id, 'heart', true);
		expect((await reactionsFor(app.db, scope, 'message', [id])).get(id)!.counts.heart).toBe(1);

		expect(await setReaction(app.db, scope, 'message', id, 'heart', false)).toBe(true);
		const after = (await reactionsFor(app.db, scope, 'message', [id])).get(id)!;
		expect(after.counts).toEqual({ thumb: 0, heart: 0 });
		expect(after.mine.heart).toBe(false);
	});

	it('gives no count and takes no reaction for a floor chat you are not on', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		const upstairs = await join(scope, first!.id);
		const downstairs = await join(scope, ground!.id);
		const id = await sendMessage(app.db, upstairs, first!.id, 'Alleen voor boven');

		expect(await setReaction(app.db, upstairs, 'message', id, 'thumb', true)).toBe(true);
		expect(await setReaction(app.db, downstairs, 'message', id, 'thumb', true)).toBe(false);
		// Not even as owner of the group.
		expect(await setReaction(app.db, scope, 'message', id, 'thumb', true)).toBe(false);

		const seen = (await reactionsFor(app.db, downstairs, 'message', [id])).get(id)!;
		expect(seen.counts).toEqual({ thumb: 0, heart: 0 });
		expect((await reactionsFor(app.db, scope, 'message', [id])).get(id)!.counts.thumb).toBe(0);
		expect((await reactionsFor(app.db, upstairs, 'message', [id])).get(id)!.counts.thumb).toBe(1);
	});

	it('refuses a message of another group, an unknown kind and a stranger', async () => {
		const scope = await newGroup();
		const other = await newGroup();
		const id = await post(other);
		expect(await setReaction(app.db, scope, 'post', id, 'thumb', true)).toBe(false);

		const mine = await post(scope);
		await expect(
			setReaction(app.db, scope, 'post', mine, 'laugh' as 'thumb', true)
		).rejects.toSatisfy((e) => hasSqlState(e, '22023'));
		const stranger = { groupId: scope.groupId, userId: await newUser() };
		expect(await setReaction(app.db, stranger, 'post', mine, 'thumb', true)).toBe(false);
	});

	it('lets the app role read only its own rows, and write none directly', async () => {
		const scope = await newGroup();
		const buur = await join(scope);
		const id = await post(scope);
		await setReaction(app.db, scope, 'post', id, 'thumb', true);
		await setReaction(app.db, buur, 'post', id, 'heart', true);

		const rows = await withContext(app.db, buur, (tx) =>
			tx.execute<{ kind: string }>(sql`select kind from reactions`)
		);
		expect(rows.map((r) => r.kind)).toEqual(['heart']);
		await expect(
			withContext(app.db, buur, (tx) => tx.execute(sql`delete from reactions`))
		).rejects.toThrow();
	});

	it('stops at thirty new reactions in a minute', async () => {
		const scope = await newGroup();
		const ids = await Promise.all(Array.from({ length: 16 }, () => post(scope)));
		for (const id of ids.slice(0, 15)) {
			expect(await setReaction(app.db, scope, 'post', id, 'thumb', true)).toBe(true);
			expect(await setReaction(app.db, scope, 'post', id, 'heart', true)).toBe(true);
		}
		await expect(setReaction(app.db, scope, 'post', ids[15]!, 'thumb', true)).rejects.toSatisfy(
			(e) => hasSqlState(e, '54000')
		);
		// Taking one back is always allowed.
		expect(await setReaction(app.db, scope, 'post', ids[0]!, 'thumb', false)).toBe(true);
	});

	it('goes with the message', async () => {
		const scope = await newGroup();
		const id = await post(scope);
		const message = await sendMessage(app.db, scope, null, 'Hallo');
		await setReaction(app.db, scope, 'post', id, 'thumb', true);
		await setReaction(app.db, scope, 'message', message, 'thumb', true);
		expect(await deletePost(app.db, scope, id)).toBe(true);
		expect(await deleteMessage(app.db, scope, null, message)).toBe(true);
		const owner = createDb(testDb.ownerUrl, { max: 1 });
		try {
			const left = await owner.db.execute<{ n: number }>(
				sql`select count(*)::int as n from reactions where group_id = ${scope.groupId}`
			);
			expect(left[0]!.n).toBe(0);
		} finally {
			await owner.close();
		}
	});
});
