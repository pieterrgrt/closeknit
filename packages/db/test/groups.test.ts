// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { eq, sql } from 'drizzle-orm';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import {
	TOO_MANY_GROUPS,
	addFloor,
	approveMember,
	consumeLoginToken,
	createDb,
	createGroup,
	createInvite,
	createLoginToken,
	deleteSubgroup,
	getDisplayName,
	groupForMember,
	hasSqlState,
	inviteForToken,
	listInvites,
	listMembers,
	listMyGroups,
	listSubgroups,
	redeemInvite,
	removeMember,
	revokeInvite,
	schema,
	setMyFloor,
	withContext,
	type Database,
	type GroupScope
} from '../src/index.ts';
import { setupTestDatabase, type TestDatabase } from './setup.ts';

const { invites, memberships, subgroupMembers, subgroups } = schema;

describe.skipIf(!process.env.TEST_DATABASE_URL)('groups, members and invitations', () => {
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
		const { token } = await createLoginToken(app.db, `member-${++count}@example.eu`);
		return (await consumeLoginToken(app.db, token))!;
	}

	async function newGroup(requireApproval = false): Promise<GroupScope & { slug: string }> {
		const userId = await newUser();
		const slug = `gebouw-${++count}`;
		const groupId = await createGroup(app.db, userId, {
			slug,
			name: `Gebouw ${count}`,
			type: 'building',
			requireApproval,
			floors: ['Begane grond', '1e "verdieping", links']
		});
		return { groupId, userId, slug };
	}

	const details = (displayName: string) => ({ displayName, unit: null, subgroupId: null });

	/** Lets a new user join through a fresh invitation. */
	async function join(scope: GroupScope, name = 'Noor'): Promise<string> {
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const userId = await newUser();
		expect(await redeemInvite(app.db, userId, token, details(name))).not.toBeNull();
		return userId;
	}

	async function setRole(scope: GroupScope, userId: string, role: 'admin' | 'member') {
		await owner.db.execute(
			sql`update memberships set role = ${role} where group_id = ${scope.groupId} and user_id = ${userId}`
		);
	}

	it('creates a group with floors and makes the creator its owner', async () => {
		const scope = await newGroup();
		expect(await listMyGroups(app.db, scope.userId)).toEqual([
			expect.objectContaining({
				id: scope.groupId,
				slug: scope.slug,
				role: 'owner',
				status: 'active'
			})
		]);
		expect((await listSubgroups(app.db, scope)).map((s) => s.name)).toEqual([
			'Begane grond',
			'1e "verdieping", links'
		]);
	});

	it('refuses a taken or malformed address, and an eleventh group', async () => {
		const scope = await newGroup();
		const make = (slug: string) =>
			createGroup(app.db, scope.userId, {
				slug,
				name: 'X',
				type: 'other',
				requireApproval: false,
				floors: []
			});
		const taken = await make(scope.slug).catch((e: unknown) => e);
		expect(hasSqlState(taken, '23505')).toBe(true);
		for (const bad of ['ab', 'Hoofd', '-streep', 'punt.punt', 'x'.repeat(41)]) {
			await expect(make(bad), bad).rejects.toThrow();
		}
		for (let i = 2; i <= 10; i++) await make(`${scope.slug}-${i}`);
		const tooMany = await make(`${scope.slug}-11`).catch((e: unknown) => e);
		expect(hasSqlState(tooMany, TOO_MANY_GROUPS)).toBe(true);
	});

	it('lets someone in with an invitation, on their floor', async () => {
		const scope = await newGroup();
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const preview = await inviteForToken(app.db, token);
		expect(preview).toMatchObject({ groupId: scope.groupId, requireApproval: false });
		expect(preview?.subgroups).toHaveLength(2);

		const userId = await newUser();
		const status = await redeemInvite(app.db, userId, token, {
			displayName: 'Noor',
			unit: '12b',
			subgroupId: preview!.subgroups[1]!.id
		});
		expect(status).toBe('active');
		expect(await getDisplayName(app.db, userId)).toBe('Noor');

		const members = await listMembers(app.db, { groupId: scope.groupId, userId });
		expect(members.find((m) => m.userId === userId)).toMatchObject({
			displayName: 'Noor',
			role: 'member',
			unit: '12b',
			subgroups: ['1e "verdieping", links']
		});
		expect(JSON.stringify(members)).not.toContain('@example.eu');

		// Using the link again changes nothing and does not count.
		expect(await redeemInvite(app.db, userId, token, details('Noor'))).toBe('active');
		expect((await listInvites(app.db, scope))[0]?.uses).toBe(1);

		const [stored] = await owner.db
			.select()
			.from(invites)
			.where(eq(invites.groupId, scope.groupId));
		expect(JSON.stringify(stored)).not.toContain(token);
	});

	it('ignores a floor of another group', async () => {
		const scope = await newGroup();
		const other = await newGroup();
		const [floor] = await listSubgroups(app.db, other);
		const { token } = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const userId = await newUser();
		await redeemInvite(app.db, userId, token, { ...details('Noor'), subgroupId: floor!.id });
		expect(
			await owner.db.select().from(subgroupMembers).where(eq(subgroupMembers.userId, userId))
		).toEqual([]);
		await expect(
			setMyFloor(app.db, { groupId: scope.groupId, userId }, floor!.id)
		).rejects.toThrow();
	});

	it('refuses invitations that are used up, expired, withdrawn or unknown', async () => {
		const scope = await newGroup();
		const once = await createInvite(app.db, scope, { days: 7, maxUses: 1 });
		const users = await Promise.all([newUser(), newUser(), newUser()]);
		// Three at once for one place: exactly one gets in.
		const results = await Promise.all(
			users.map((u) => redeemInvite(app.db, u, once.token, details('Noor')))
		);
		expect(results.filter((r) => r === 'active')).toHaveLength(1);
		expect(await inviteForToken(app.db, once.token)).toBeNull();

		const userId = await newUser();
		const old = await createInvite(app.db, scope, { days: -1, maxUses: null });
		expect(await inviteForToken(app.db, old.token)).toBeNull();
		expect(await redeemInvite(app.db, userId, old.token, details('Noor'))).toBeNull();

		const gone = await createInvite(app.db, scope, { days: 7, maxUses: null });
		const [listed] = await listInvites(app.db, scope);
		expect(await revokeInvite(app.db, scope, listed!.id)).toBe(true);
		expect(await redeemInvite(app.db, userId, gone.token, details('Noor'))).toBeNull();
		expect(await redeemInvite(app.db, userId, 'unknown', details('Noor'))).toBeNull();

		expect(await listMyGroups(app.db, userId)).toEqual([]);
		// A failed attempt does not change the name either.
		expect(await getDisplayName(app.db, userId)).toBeNull();
	});

	it('keeps people waiting when the group approves members', async () => {
		const scope = await newGroup(true);
		const member = await join(scope, 'Wachtend');
		const asMember = { groupId: scope.groupId, userId: member };
		expect((await groupForMember(app.db, scope.groupId, member))?.status).toBe('pending');

		// Waiting: sees no members, cannot let themselves in, invite or pick a floor.
		expect(await listMembers(app.db, asMember)).toEqual([]);
		// The tables themselves say the same: only their own row.
		await withContext(app.db, asMember, async (tx) => {
			expect((await tx.select().from(memberships)).map((m) => m.userId)).toEqual([member]);
			expect(await tx.select().from(subgroups)).toEqual([]);
			expect(await tx.select().from(subgroupMembers)).toEqual([]);
		});
		expect(await approveMember(app.db, asMember, member)).toBe(false);
		await expect(createInvite(app.db, asMember, { days: 7, maxUses: null })).rejects.toThrow();
		const [floor] = await listSubgroups(app.db, scope);
		await expect(setMyFloor(app.db, asMember, floor!.id)).rejects.toThrow();

		expect(await approveMember(app.db, scope, member)).toBe(true);
		expect(await listMembers(app.db, asMember)).toHaveLength(2);
		// Letting in does not go backwards.
		await expect(
			withContext(app.db, scope, (tx) =>
				tx.update(memberships).set({ status: 'pending' }).where(eq(memberships.userId, member))
			)
		).rejects.toThrow();

		// An ordinary member does not see who is waiting.
		const next = await join(scope, 'Volgende');
		expect((await listMembers(app.db, asMember)).map((m) => m.userId)).not.toContain(next);
		expect((await listMembers(app.db, scope)).map((m) => m.userId)).toContain(next);
		// Nor in the tables themselves, where an owner does see them.
		await owner.db
			.insert(subgroupMembers)
			.values({ groupId: scope.groupId, subgroupId: floor!.id, userId: next });
		for (const [viewer, seen] of [
			[asMember, false],
			[scope, true]
		] as const) {
			await withContext(app.db, viewer, async (tx) => {
				for (const table of [memberships, subgroupMembers]) {
					const ids = (await tx.select().from(table)).map((r) => r.userId);
					expect(ids.includes(next)).toBe(seen);
				}
			});
		}
		expect(await removeMember(app.db, scope, next)).toBe(true);
	});

	it('checks roles in the database', async () => {
		const scope = await newGroup();
		const a = await join(scope, 'A');
		const b = await join(scope, 'B');
		const asA = { groupId: scope.groupId, userId: a };

		// A member cannot manage anything.
		expect(await removeMember(app.db, asA, b)).toBe(false);
		expect(await removeMember(app.db, asA, scope.userId)).toBe(false);
		expect(await listInvites(app.db, asA)).toEqual([]);
		await expect(addFloor(app.db, asA, 'Zolder')).rejects.toThrow();
		const [floor] = await listSubgroups(app.db, scope);
		expect(await deleteSubgroup(app.db, asA, floor!.id)).toBe(false);

		// An admin manages members, but not the owner or another admin.
		await setRole(scope, a, 'admin');
		const c = await join(scope, 'C');
		await setRole(scope, c, 'admin');
		expect(await removeMember(app.db, asA, scope.userId)).toBe(false);
		expect(await removeMember(app.db, asA, c)).toBe(false);
		expect(await removeMember(app.db, asA, b)).toBe(true);
		expect(await removeMember(app.db, scope, c)).toBe(true);

		// Leaving works, except for the owner.
		expect(await removeMember(app.db, asA, a)).toBe(true);
		expect(await removeMember(app.db, scope, scope.userId)).toBe(false);
	});

	it('cannot add members, change roles or rewrite invitations directly', async () => {
		const scope = await newGroup();
		const outsider = await newUser();
		const tries = [
			sql`insert into memberships (group_id, user_id, role, status) values (${scope.groupId}, ${outsider}, 'owner', 'active')`,
			sql`update memberships set role = 'owner' where group_id = ${scope.groupId}`,
			sql`update invites set uses = 0 where group_id = ${scope.groupId}`,
			sql`update invites set expires_at = now() + interval '1 year' where group_id = ${scope.groupId}`
		];
		for (const statement of tries) {
			await expect(withContext(app.db, scope, (tx) => tx.execute(statement))).rejects.toThrow();
		}
	});

	it('keeps groups apart', async () => {
		const a = await newGroup();
		const b = await newGroup();
		await createInvite(app.db, b, { days: 7, maxUses: null });

		expect(await groupForMember(app.db, b.groupId, a.userId)).toBeNull();
		// The owner of A, even in the context of B, is nobody there.
		const crossed = { groupId: b.groupId, userId: a.userId };
		expect(await listMembers(app.db, crossed)).toEqual([]);
		expect(await listInvites(app.db, crossed)).toEqual([]);
		expect(await removeMember(app.db, crossed, b.userId)).toBe(false);

		await withContext(app.db, a, async (tx) => {
			for (const table of [memberships, subgroups, invites]) {
				const rows = await tx.select().from(table);
				expect(rows.every((r) => r.groupId === a.groupId)).toBe(true);
			}
		});
		// Without a context nothing is visible.
		for (const table of [memberships, subgroups, subgroupMembers, invites]) {
			expect(await app.db.select().from(table)).toEqual([]);
		}
	});

	it('moves between floors and manages the list', async () => {
		const scope = await newGroup();
		const [ground, first] = await listSubgroups(app.db, scope);
		await setMyFloor(app.db, scope, ground!.id);
		await setMyFloor(app.db, scope, first!.id);
		expect((await listSubgroups(app.db, scope)).map((s) => s.mine)).toEqual([false, true]);

		await addFloor(app.db, scope, 'Dakterras');
		const twice = await addFloor(app.db, scope, 'Dakterras').catch((e: unknown) => e);
		expect(hasSqlState(twice, '23505')).toBe(true);
		expect(await deleteSubgroup(app.db, scope, first!.id)).toBe(true);
		expect(await listSubgroups(app.db, scope)).toEqual([
			{ id: ground!.id, name: 'Begane grond', mine: false },
			{ id: expect.any(String), name: 'Dakterras', mine: false }
		]);
		await setMyFloor(app.db, scope, null);
	});
});
