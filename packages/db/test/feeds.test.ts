// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Subscription links for the group calendar. */

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	cancelEvent,
	consumeLoginToken,
	createCalendarFeed,
	createDb,
	createEvent,
	createGroup,
	createInvite,
	createLoginToken,
	deleteAccount,
	feedContext,
	hasCalendarFeed,
	hashToken,
	listFeedEvents,
	listSubgroups,
	redeemInvite,
	removeMember,
	revokeCalendarFeed,
	schema,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { calendarFeeds, events } = schema;

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

describe.skipIf(!process.env.TEST_DATABASE_URL)('calendar subscription feeds', () => {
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
		const { token } = await createLoginToken(app.db, `feed-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(): Promise<GroupScope> {
		const userId = await newUser();
		const groupId = await createGroup(app.db, userId, {
			slug: `feed-${++count}`,
			name: `Feed ${count}`,
			type: 'building',
			requireApproval: false,
			floors: ['Begane grond', '1e verdieping']
		});
		return { groupId, userId };
	}

	async function join(
		scope: GroupScope,
		displayName: string,
		subgroupId: string | null = null
	): Promise<GroupScope> {
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const member = await newUser();
		await redeemInvite(app.db, member, token, { displayName, unit: '4a', subgroupId });
		return { groupId: scope.groupId, userId: member };
	}

	async function floors(scope: GroupScope): Promise<[string, string]> {
		const [ground, first] = await listSubgroups(app.db, scope);
		return [ground!.id, first!.id];
	}

	it('keeps one link per member and group, stores only its hash and renews it', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		const token = await createCalendarFeed(app.db, buur);
		expect(token).toMatch(/^[A-Za-z0-9_-]{32,}$/);
		expect(await feedContext(app.db, token!)).toEqual(buur);
		expect(await hasCalendarFeed(app.db, buur)).toBe(true);

		const rows = await owner.db
			.select({ tokenHash: calendarFeeds.tokenHash })
			.from(calendarFeeds)
			.where(eq(calendarFeeds.userId, buur.userId));
		expect(rows).toHaveLength(1);
		expect(rows[0]!.tokenHash).toBe(hashToken(token!));
		expect(rows[0]!.tokenHash).not.toBe(token);

		// Another member gets their own link; it does not open the first member's feed.
		const ander = await join(scope, 'Ander');
		const otherToken = await createCalendarFeed(app.db, ander);
		expect(otherToken).not.toBe(token);
		expect(await feedContext(app.db, otherToken!)).toEqual(ander);
		expect(await feedContext(app.db, token!)).toEqual(buur);

		// A new link replaces the old one, still with one row.
		const renewed = await createCalendarFeed(app.db, buur);
		expect(renewed).not.toBe(token);
		expect(await feedContext(app.db, token!)).toBeNull();
		expect(await feedContext(app.db, renewed!)).toEqual(buur);
		const count = await owner.db
			.select({ id: calendarFeeds.id })
			.from(calendarFeeds)
			.where(eq(calendarFeeds.userId, buur.userId));
		expect(count).toHaveLength(1);
	});

	it('revokes a link and refuses one for someone outside the group', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		const token = await createCalendarFeed(app.db, buur);
		expect(await revokeCalendarFeed(app.db, buur)).toBe(true);
		expect(await feedContext(app.db, token!)).toBeNull();
		expect(await hasCalendarFeed(app.db, buur)).toBe(false);
		expect(await revokeCalendarFeed(app.db, buur)).toBe(false);

		const stranger = await newUser();
		expect(
			await createCalendarFeed(app.db, { groupId: scope.groupId, userId: stranger })
		).toBeNull();
	});

	it('goes when the member leaves or the account is deleted', async () => {
		const scope = await newGroup();
		const leaving = await join(scope, 'Weg');
		const token = await createCalendarFeed(app.db, leaving);
		expect(await removeMember(app.db, scope, leaving.userId)).toBe(true);
		expect(await feedContext(app.db, token!)).toBeNull();
		const afterLeave = await owner.db
			.select({ id: calendarFeeds.id })
			.from(calendarFeeds)
			.where(eq(calendarFeeds.userId, leaving.userId));
		expect(afterLeave).toHaveLength(0);

		const gone = await join(scope, 'Account weg');
		const goneToken = await createCalendarFeed(app.db, gone);
		expect(await deleteAccount(app.db, gone.userId)).toBe(true);
		expect(await feedContext(app.db, goneToken!)).toBeNull();
		const afterDelete = await owner.db
			.select({ id: calendarFeeds.id })
			.from(calendarFeeds)
			.where(eq(calendarFeeds.userId, gone.userId));
		expect(afterDelete).toHaveLength(0);
	});

	it('shows the group and the member’s floors, without cancelled or older than 30 days', async () => {
		const scope = await newGroup();
		const [ground, first] = await floors(scope);
		const upstairs = await join(scope, 'Boven', first);
		const downstairs = await join(scope, 'Beneden', ground);
		const start = Date.now();

		const add = (actor: GroupScope, title: string, subgroupId: string | null, hours: number) =>
			createEvent(app.db, actor, {
				title,
				description: '',
				location: '',
				startsAt: new Date(start + hours * HOUR),
				endsAt: null,
				subgroupId,
				capacity: null
			});
		await add(scope, 'Hele groep', null, 24);
		await add(upstairs, 'Eerste verdieping', first, 48);
		await add(downstairs, 'Begane grond', ground, 72);
		const cancelled = await add(scope, 'Afgelast', null, 96);
		await cancelEvent(app.db, scope, cancelled);
		const old = await add(scope, 'Oud', null, 120);
		await owner.db
			.update(events)
			.set({ startsAt: new Date(start - 31 * DAY), endsAt: null })
			.where(eq(events.id, old));

		const titles = async (member: GroupScope) =>
			(await listFeedEvents(app.db, member)).map((event) => event.title);

		expect(await titles(upstairs)).toEqual(['Hele groep', 'Eerste verdieping']);
		expect(await titles(downstairs)).toEqual(['Hele groep', 'Begane grond']);
		expect(await titles(scope)).toEqual(['Hele groep']);
	});

	it('does not let the app role write feeds or read another member’s', async () => {
		const scope = await newGroup();
		const buur = await join(scope, 'Buur');
		await createCalendarFeed(app.db, buur);

		await expect(
			withContext(app.db, buur, (tx) =>
				tx.execute(
					sql`insert into calendar_feeds (group_id, user_id, token_hash) values (${buur.groupId}, ${buur.userId}, 'x')`
				)
			)
		).rejects.toThrow();

		// The owner of the group does not see the member's feed.
		const theirs = await withContext(app.db, scope, (tx) =>
			tx.execute(sql`select id from calendar_feeds`)
		);
		expect(theirs).toHaveLength(0);
		const own = await withContext(app.db, buur, (tx) =>
			tx.execute(sql`select id from calendar_feeds`)
		);
		expect(own).toHaveLength(1);
	});
});
