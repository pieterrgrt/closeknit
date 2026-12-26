// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { and, eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	TOO_MANY_GROUPS,
	addPasskey,
	consumeLoginToken,
	createComment,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	createPost,
	createReport,
	createSession,
	deleteAccount,
	deleteGroup,
	getSessionUser,
	hasSqlState,
	listMembers,
	listMyGroups,
	listSubgroups,
	markSeen,
	redeemInvite,
	removeWithReason,
	resolveGroupSlug,
	schema,
	sendMessage,
	setMyFloor,
	transferOwnership,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { groups, memberships, users } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('handing over and deleting', () => {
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

	async function newUser(email = `weg-${++count}@example.eu`): Promise<string> {
		const { token } = await createLoginToken(app.db, email);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(
		userId: string,
		requireApproval = false
	): Promise<GroupScope & { slug: string }> {
		const slug = `weg-${++count}`;
		const groupId = await createGroup(app.db, userId, {
			slug,
			name: `Weg ${count}`,
			type: 'building',
			requireApproval,
			floors: ['Begane grond']
		});
		return { groupId, userId, slug };
	}

	async function join(scope: GroupScope, displayName = 'Noor'): Promise<GroupScope> {
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const userId = await newUser();
		await redeemInvite(app.db, userId, token, { displayName, unit: null, subgroupId: null });
		return { groupId: scope.groupId, userId };
	}

	/** A bit of everything in the group, by both and about both. */
	async function fill(a: GroupScope, b: GroupScope): Promise<void> {
		const [floor] = await listSubgroups(app.db, a);
		for (const [me, other] of [
			[a, b],
			[b, a]
		] as const) {
			await setMyFloor(app.db, me, floor!.id);
			await sendMessage(app.db, me, null, 'Aan iedereen');
			await sendMessage(app.db, me, floor!.id, 'Aan de verdieping');
			const post = await createPost(app.db, me, {
				title: 'Bericht',
				body: '',
				subgroupId: floor!.id
			});
			await createComment(app.db, me, post, 'Eigen reactie');
			const reply = await createComment(app.db, other, post, 'Reactie van de ander');
			await createReport(app.db, other, { postId: post, commentId: null }, 'spam', '');
			await createReport(app.db, me, { postId: post, commentId: reply }, 'other', '');
		}
		// And one thing the owner removed with reasons.
		const gone = await sendMessage(app.db, b, null, 'Reclame');
		expect(await removeWithReason(app.db, a, 'message', gone, 'Geen reclame')).toBe(true);
	}

	const inGroup = [
		'memberships',
		'subgroups',
		'subgroup_members',
		'invites',
		'posts',
		'comments',
		'messages',
		'reports',
		'removals'
	];

	async function rowsPerTable(groupId: string): Promise<Record<string, number>> {
		const counts: Record<string, number> = {};
		for (const table of inGroup) {
			const rows = await owner.db.execute<{ n: number }>(
				sql`select count(*)::int as n from ${sql.identifier(table)} where group_id = ${groupId}`
			);
			counts[table] = rows[0]!.n;
		}
		return counts;
	}

	const owners = (groupId: string) =>
		owner.db
			.select({ userId: memberships.userId })
			.from(memberships)
			.where(and(eq(memberships.groupId, groupId), eq(memberships.role, 'owner')));

	it('lets only the owner hand over, only to an active member, with one owner after it', async () => {
		const scope = await newGroup(await newUser(), true);
		const waiting = await join(scope);
		const outsider = await newUser();
		expect(await transferOwnership(app.db, scope, waiting.userId)).toBe(false);
		expect(await transferOwnership(app.db, scope, outsider)).toBe(false);
		expect(await transferOwnership(app.db, scope, scope.userId)).toBe(false);

		await owner.db
			.update(memberships)
			.set({ status: 'active' })
			.where(eq(memberships.userId, waiting.userId));
		expect(await transferOwnership(app.db, waiting, waiting.userId)).toBe(false);
		expect(await transferOwnership(app.db, { ...scope, userId: outsider }, waiting.userId)).toBe(
			false
		);
		expect(await owners(scope.groupId)).toEqual([{ userId: scope.userId }]);

		expect(await transferOwnership(app.db, scope, waiting.userId)).toBe(true);
		expect(await owners(scope.groupId)).toEqual([{ userId: waiting.userId }]);
		const members = await listMembers(app.db, scope);
		expect(members.find((m) => m.userId === scope.userId)?.role).toBe('admin');
		// The old owner has nothing left to hand over, also not as an admin.
		expect(await transferOwnership(app.db, scope, scope.userId)).toBe(false);
	});

	it('leaves one owner when a group is handed to two people at once', async () => {
		const scope = await newGroup(await newUser());
		const [a, b] = [await join(scope), await join(scope)];
		const done = await Promise.all([
			transferOwnership(app.db, scope, a.userId),
			transferOwnership(app.db, scope, b.userId)
		]);
		expect(done.filter(Boolean)).toHaveLength(1);
		expect(await owners(scope.groupId)).toHaveLength(1);
	});

	it('does not hand a group to someone who already owns ten', async () => {
		const scope = await newGroup(await newUser());
		const member = await join(scope);
		for (let i = 0; i < 10; i++) await newGroup(member.userId);
		const refused = await transferOwnership(app.db, scope, member.userId).catch((e: unknown) => e);
		expect(hasSqlState(refused, TOO_MANY_GROUPS)).toBe(true);
		expect(await owners(scope.groupId)).toEqual([{ userId: scope.userId }]);
	});

	it('deletes a group with everything in it, for the owner only, and no other group', async () => {
		const scope = await newGroup(await newUser());
		const member = await join(scope);
		await fill(scope, member);
		const other = await newGroup(scope.userId);
		await fill(other, await join(other));
		const otherBefore = await rowsPerTable(other.groupId);
		expect(Object.values(await rowsPerTable(scope.groupId)).every((n) => n > 0)).toBe(true);

		expect(await deleteGroup(app.db, member)).toBe(false);
		await owner.db
			.update(memberships)
			.set({ role: 'admin' })
			.where(eq(memberships.userId, member.userId));
		expect(await deleteGroup(app.db, member)).toBe(false);
		expect(await deleteGroup(app.db, { ...scope, userId: await newUser() })).toBe(false);
		expect(await resolveGroupSlug(app.db, scope.slug)).toBe(scope.groupId);

		expect(await deleteGroup(app.db, scope)).toBe(true);
		expect(await resolveGroupSlug(app.db, scope.slug)).toBeNull();
		expect(Object.values(await rowsPerTable(scope.groupId)).every((n) => n === 0)).toBe(true);
		expect(await rowsPerTable(other.groupId)).toEqual(otherBefore);
		expect((await listMyGroups(app.db, scope.userId)).map((g) => g.id)).toEqual([other.groupId]);
	});

	it('deletes an account with everything of it, and leaves the rest of the group', async () => {
		const scope = await newGroup(await newUser());
		const email = `vertrekker-${++count}@example.eu`;
		const userId = await newUser(email);
		const { token: invite } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		await redeemInvite(app.db, userId, invite, {
			displayName: 'Noor',
			unit: null,
			subgroupId: null
		});
		const member = { groupId: scope.groupId, userId };
		await fill(scope, member);
		await markSeen(app.db, member, 'board');
		const { token: session } = await createSession(app.db, userId);
		await addPasskey(app.db, userId, {
			credentialId: 'vertrekker',
			publicKey: 'sleutel',
			counter: 0,
			transports: [],
			name: 'Telefoon'
		});
		const { token: openLink } = await createLoginToken(app.db, email);

		expect(await deleteAccount(app.db, userId)).toBe(true);

		expect(await getSessionUser(app.db, session)).toBeNull();
		// A link sent before does not open a new account.
		expect(await consumeLoginToken(app.db, openLink)).toBeNull();
		for (const table of ['users', 'sessions', 'passkeys', 'memberships', 'actors', 'last_seen']) {
			const column = sql.identifier(table === 'users' ? 'id' : 'user_id');
			const rows = await owner.db.execute(
				sql`select 1 from ${sql.identifier(table)} where ${column} = ${userId}`
			);
			expect(rows, table).toHaveLength(0);
		}
		// The owner's own message with their reply, and their chat; the reports were
		// all by or about the one who left.
		expect(await rowsPerTable(scope.groupId)).toEqual({
			memberships: 1,
			subgroups: 1,
			subgroup_members: 1,
			invites: 1,
			posts: 1,
			comments: 1,
			messages: 2,
			reports: 0,
			removals: 0
		});
		expect(await deleteAccount(app.db, userId)).toBe(false);
	});

	it('refuses to delete an account that owns a group, until it is handed over', async () => {
		const scope = await newGroup(await newUser());
		const member = await join(scope);
		expect(await deleteAccount(app.db, scope.userId)).toBe(false);
		expect(await owner.db.select().from(users).where(eq(users.id, scope.userId))).toHaveLength(1);

		await transferOwnership(app.db, scope, member.userId);
		expect(await deleteAccount(app.db, scope.userId)).toBe(true);
		expect(await owner.db.select().from(groups).where(eq(groups.id, scope.groupId))).toHaveLength(
			1
		);
		expect(await owners(scope.groupId)).toEqual([{ userId: member.userId }]);
	});

	it('never leaves a group without an owner when handing over and deleting cross', async () => {
		for (let i = 0; i < 5; i++) {
			const scope = await newGroup(await newUser());
			const member = await join(scope);
			const [handed, deleted] = await Promise.all([
				transferOwnership(app.db, scope, member.userId),
				deleteAccount(app.db, member.userId)
			]);
			expect(handed).toBe(!deleted);
			expect(await owners(scope.groupId)).toHaveLength(1);
		}
	});
});
