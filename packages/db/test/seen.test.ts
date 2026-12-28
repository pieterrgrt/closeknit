// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	UNSEEN_MAX,
	consumeLoginToken,
	createDb,
	createEvent,
	createGroup,
	createInvite,
	createLoginToken,
	createPost,
	listSubgroups,
	markSeen,
	redeemInvite,
	sendMessage,
	unseenCounts,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

describe.skipIf(!process.env.TEST_DATABASE_URL)('what is new since the last visit', () => {
	let testDb: TestDatabase;
	let owner: Database;
	let app: Database;
	let count = 0;

	beforeAll(async () => {
		testDb = await setupTestDatabase();
		owner = createDb(testDb.ownerUrl, { max: 1 });
		app = createDb(testDb.appUrl, { max: 4 });
	});

	afterAll(async () => {
		await app?.close();
		await owner?.close();
		await testDb?.drop();
	});

	async function newUser(): Promise<string> {
		const { token } = await createLoginToken(app.db, `seen-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `seen-${++count}`,
			name: `Seen ${count}`,
			type: 'building',
			requireApproval: false,
			floors: ['Begane grond', '1e verdieping']
		});
		return { groupId, userId };
	}

	async function join(
		{ groupId, userId }: GroupScope,
		displayName: string,
		subgroupId: string | null = null
	): Promise<GroupScope> {
		const { token } = await createInvite(app.db, { groupId, userId }, { days: 7, maxUses: null });
		const member = await newUser();
		await redeemInvite(app.db, member, token, { displayName, unit: '4a', subgroupId });
		return { groupId, userId: member };
	}

	const post = (scope: GroupScope, title = 'Bericht') =>
		createPost(app.db, scope, { title, body: '', subgroupId: null });

	it('counts what others wrote and not what you wrote yourself', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		expect(await unseenCounts(app.db, scope)).toEqual({ board: 0, chat: 0, calendar: 0 });

		await post(buur);
		await post(buur);
		await post(scope);
		await sendMessage(app.db, buur, null, 'Hallo');
		await createEvent(app.db, buur, {
			title: 'Koffie',
			description: '',
			location: '',
			startsAt: new Date(Date.now() + 86_400_000),
			endsAt: null,
			subgroupId: null,
			capacity: null
		});

		expect(await unseenCounts(app.db, scope)).toEqual({ board: 2, chat: 1, calendar: 1 });
		expect(await unseenCounts(app.db, buur)).toEqual({ board: 1, chat: 0, calendar: 0 });
	});

	it('starts again from the last visit, and answers with the time before it', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		await post(buur);

		const first = await markSeen(app.db, scope, 'board');
		expect(first).toBeInstanceOf(Date);
		expect((await unseenCounts(app.db, scope)).board).toBe(0);
		// Only that page: the chat and the calendar are still as they were.
		await sendMessage(app.db, buur, null, 'Hallo');
		expect((await unseenCounts(app.db, scope)).chat).toBe(1);

		await post(buur);
		expect((await unseenCounts(app.db, scope)).board).toBe(1);
		const second = await markSeen(app.db, scope, 'board');
		expect(second!.getTime()).toBeGreaterThan(first!.getTime());
		expect((await unseenCounts(app.db, scope)).board).toBe(0);
	});

	it('counts no more than ten', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		for (let i = 0; i < UNSEEN_MAX + 3; i++) await post(buur, `Bericht ${i}`);
		expect((await unseenCounts(app.db, scope)).board).toBe(UNSEEN_MAX);
	});

	it('does not count a floor chat or activity of a floor you are not on', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		const upstairs = await join(scope, 'Boven', first!.id);
		const downstairs = await join(scope, 'Beneden', ground!.id);

		await sendMessage(app.db, upstairs, first!.id, 'Alleen voor boven');
		await createEvent(app.db, upstairs, {
			title: 'Trap schoonmaken',
			description: '',
			location: '',
			startsAt: new Date(Date.now() + 86_400_000),
			endsAt: null,
			subgroupId: first!.id,
			capacity: null
		});

		expect(await unseenCounts(app.db, downstairs)).toEqual({ board: 0, chat: 0, calendar: 0 });
		expect(await unseenCounts(app.db, scope)).toEqual({ board: 0, chat: 0, calendar: 0 });
		// A neighbour on the same floor does see it.
		const neighbour = await join(scope, 'Buur boven', first!.id);
		await sendMessage(app.db, upstairs, first!.id, 'Nog iets');
		expect((await unseenCounts(app.db, neighbour)).chat).toBe(1);
	});

	it('keeps what one member saw from the others and from other groups', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		const other = await newGroup();
		await post(buur);
		await markSeen(app.db, scope, 'board');

		// The other member's own marker is not touched.
		await post(scope);
		expect((await unseenCounts(app.db, buur)).board).toBe(1);
		// Someone outside the group reads nothing of it.
		const stranger = { groupId: scope.groupId, userId: other.userId };
		expect(await markSeen(app.db, stranger, 'board')).toBeNull();
		expect(await unseenCounts(app.db, stranger)).toEqual({ board: 0, chat: 0, calendar: 0 });
		const rows = await withContext(app.db, buur, (tx) => tx.execute(sql`select * from last_seen`));
		expect(rows).toHaveLength(0);
	});

	it('does not let the app role write the markers directly', async () => {
		const scope = await newGroup();
		await expect(
			withContext(app.db, scope, (tx) =>
				tx.execute(
					sql`insert into last_seen (group_id, user_id, area) values (${scope.groupId}, ${scope.userId}, 'board')`
				)
			)
		).rejects.toThrow();
		await expect(
			withContext(app.db, scope, (tx) => tx.execute(sql`select app.mark_seen('wiki')`))
		).rejects.toThrow();
	});

	it('goes when the member leaves', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		await markSeen(app.db, buur, 'chat');
		await owner.db.execute(
			sql`delete from memberships where group_id = ${buur.groupId} and user_id = ${buur.userId}`
		);
		const rows = await owner.db.execute(
			sql`select 1 from last_seen where user_id = ${buur.userId}`
		);
		expect(rows).toHaveLength(0);
	});
});
