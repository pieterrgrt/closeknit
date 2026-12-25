// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Groups, members and invitations: the database side.
 *
 * Everything that happens before someone is a member (creating a group, looking
 * at an invitation, using it) goes through `SECURITY DEFINER` functions. The
 * rest runs in the context of the group and the signed-in user, where Row Level
 * Security also checks the role.
 */

import { and, asc, desc, eq, sql } from 'drizzle-orm';
import { generateToken, hashToken } from './auth.ts';
import type { Db } from './client.ts';
import { withContext } from './context.ts';
import { groups, invites, memberships, subgroupMembers, subgroups, users } from './schema.ts';

export type GroupType = (typeof groups.$inferSelect)['type'];
export type Role = (typeof memberships.$inferSelect)['role'];
export type MemberStatus = (typeof memberships.$inferSelect)['status'];

/** The group and the signed-in user that a call is about. */
export interface GroupScope {
	groupId: string;
	userId: string;
}

export interface NewGroup {
	slug: string;
	name: string;
	type: GroupType;
	requireApproval: boolean;
	/** Names of the floors, in order. */
	floors: string[];
}

export interface MyGroup {
	id: string;
	slug: string;
	name: string;
	role: Role;
	status: MemberStatus;
}

export interface Subgroup {
	id: string;
	name: string;
}

export interface InvitePreview {
	groupId: string;
	slug: string;
	name: string;
	requireApproval: boolean;
	subgroups: Subgroup[];
}

export interface Member {
	userId: string;
	displayName: string | null;
	role: Role;
	status: MemberStatus;
	unit: string | null;
	joinedAt: Date;
	subgroups: string[];
}

export interface InviteSummary {
	id: string;
	expiresAt: Date;
	maxUses: number | null;
	uses: number;
	createdAt: Date;
}

/** SQLSTATE that `app.create_group()` raises when someone owns too many groups. */
export const TOO_MANY_GROUPS = 'CK001';

/** Whether a database error (possibly wrapped by Drizzle) has this SQLSTATE. */
export function hasSqlState(cause: unknown, code: string): boolean {
	for (let e = cause; e && typeof e === 'object'; e = (e as { cause?: unknown }).cause) {
		if ((e as { code?: unknown }).code === code) return true;
	}
	return false;
}

/** Creates a group with the signed-in user as its owner. Throws 23505 if the slug is taken. */
export async function createGroup(db: Db, userId: string, group: NewGroup): Promise<string> {
	return withContext(db, { userId }, async (tx) => {
		const rows = await tx.execute<{ id: string }>(
			sql`select app.create_group(${group.slug}, ${group.name}, ${group.type}, ${group.requireApproval},
				array(select jsonb_array_elements_text(${JSON.stringify(group.floors)}::text::jsonb))) as id`
		);
		return rows[0]!.id;
	});
}

/** The groups the signed-in user is in, or waiting to get into, by name. */
export async function listMyGroups(db: Db, userId: string): Promise<MyGroup[]> {
	return withContext(db, { userId }, async (tx) => {
		const rows = await tx.execute<MyGroup & Record<string, unknown>>(
			sql`select id, slug, name, role, status from app.my_groups()`
		);
		return [...rows];
	});
}

/** The group behind a live invitation, or null if the link no longer works. */
export async function inviteForToken(db: Db, token: string): Promise<InvitePreview | null> {
	const rows = await db.execute<{
		group_id: string;
		slug: string;
		name: string;
		require_approval: boolean;
		subgroups: Subgroup[];
	}>(sql`select * from app.invite_for_token(${hashToken(token)})`);
	const row = rows[0];
	if (!row) return null;
	return {
		groupId: row.group_id,
		slug: row.slug,
		name: row.name,
		requireApproval: row.require_approval,
		subgroups: row.subgroups
	};
}

/**
 * Uses an invitation for the signed-in user. Returns the status of the
 * membership, or null if the link no longer works. Someone who is already in
 * the group keeps the membership they have, and does not use up the link.
 */
export async function redeemInvite(
	db: Db,
	userId: string,
	token: string,
	details: { displayName: string; unit: string | null; subgroupId: string | null }
): Promise<MemberStatus | null> {
	return withContext(db, { userId }, async (tx) => {
		const rows = await tx.execute<{ status: MemberStatus | null }>(
			sql`select app.redeem_invite(${hashToken(token)}, ${details.unit}, ${details.subgroupId}) as status`
		);
		const status = rows[0]?.status ?? null;
		if (status) {
			await tx.update(users).set({ displayName: details.displayName }).where(eq(users.id, userId));
		}
		return status;
	});
}

/** The signed-in user's display name, if they have given one. */
export async function getDisplayName(db: Db, userId: string): Promise<string | null> {
	const rows = await withContext(db, { userId }, (tx) =>
		tx.select({ name: users.displayName }).from(users).where(eq(users.id, userId))
	);
	return rows[0]?.name ?? null;
}

export async function setDisplayName(db: Db, userId: string, displayName: string): Promise<void> {
	await withContext(db, { userId }, (tx) =>
		tx.update(users).set({ displayName }).where(eq(users.id, userId))
	);
}

/** The members of a group; people waiting for approval only show for owners and admins. */
export async function listMembers(db: Db, scope: GroupScope): Promise<Member[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{
			user_id: string;
			display_name: string | null;
			role: Role;
			status: MemberStatus;
			unit: string | null;
			joined_at: string | Date;
			subgroups: string[];
		}>(sql`select * from app.group_members()`);
		return rows.map((row) => ({
			userId: row.user_id,
			displayName: row.display_name,
			role: row.role,
			status: row.status,
			unit: row.unit,
			joinedAt: new Date(row.joined_at),
			subgroups: row.subgroups
		}));
	});
}

/** Lets a waiting person in; false if there was nobody to let in, or no right to. */
export async function approveMember(db: Db, scope: GroupScope, memberId: string): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.update(memberships)
			.set({ status: 'active' })
			.where(
				and(
					eq(memberships.groupId, scope.groupId),
					eq(memberships.userId, memberId),
					eq(memberships.status, 'pending')
				)
			)
			.returning({ userId: memberships.userId })
	);
	return rows.length > 0;
}

/**
 * Ends a membership: leaving, turning someone down or removing them. False if
 * there was no such member, or no right to (an owner cannot leave).
 */
export async function removeMember(db: Db, scope: GroupScope, memberId: string): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.delete(memberships)
			.where(and(eq(memberships.groupId, scope.groupId), eq(memberships.userId, memberId)))
			.returning({ userId: memberships.userId })
	);
	return rows.length > 0;
}

/** The floors and other subgroups, and which ones the signed-in user is in. */
export async function listSubgroups(
	db: Db,
	scope: GroupScope
): Promise<(Subgroup & { mine: boolean })[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({ id: subgroups.id, name: subgroups.name, member: subgroupMembers.userId })
			.from(subgroups)
			.leftJoin(
				subgroupMembers,
				and(eq(subgroupMembers.subgroupId, subgroups.id), eq(subgroupMembers.userId, scope.userId))
			)
			.where(eq(subgroups.groupId, scope.groupId))
			.orderBy(asc(subgroups.position), asc(subgroups.name));
		return rows.map(({ id, name, member }) => ({ id, name, mine: member !== null }));
	});
}

/** Adds a floor at the end of the list. Throws 23505 if the name exists. */
export async function addFloor(db: Db, scope: GroupScope, name: string): Promise<void> {
	await withContext(db, scope, (tx) =>
		tx.insert(subgroups).values({
			groupId: scope.groupId,
			name,
			position: sql`(select coalesce(max(position) + 1, 0) from subgroups where group_id = ${scope.groupId})`
		})
	);
}

export async function deleteSubgroup(db: Db, scope: GroupScope, id: string): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.delete(subgroups)
			.where(and(eq(subgroups.groupId, scope.groupId), eq(subgroups.id, id)))
			.returning({ id: subgroups.id })
	);
	return rows.length > 0;
}

/** Puts the signed-in user on one floor, or on none. */
export async function setMyFloor(
	db: Db,
	scope: GroupScope,
	subgroupId: string | null
): Promise<void> {
	await withContext(db, scope, async (tx) => {
		await tx
			.delete(subgroupMembers)
			.where(
				and(
					eq(subgroupMembers.groupId, scope.groupId),
					eq(subgroupMembers.userId, scope.userId),
					sql`${subgroupMembers.subgroupId} in (select id from subgroups where kind = 'floor')`
				)
			);
		if (subgroupId) await tx.insert(subgroupMembers).values({ ...scope, subgroupId });
	});
}

/** Whether the signed-in member wants e-mail for urgent messages of this group. */
export async function getMyUrgentMail(db: Db, scope: GroupScope): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.select({ urgentMail: memberships.urgentMail })
			.from(memberships)
			.where(and(eq(memberships.groupId, scope.groupId), eq(memberships.userId, scope.userId)))
	);
	return rows[0]?.urgentMail ?? true;
}

/** Turns the e-mail for urgent messages of this group on or off; false without an active membership. */
export function setMyUrgentMail(db: Db, scope: GroupScope, on: boolean): Promise<boolean> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ done: boolean }>(
			sql`select app.set_urgent_mail(${on}) as done`
		);
		return rows[0]!.done === true;
	});
}

/** Makes an invitation. The token is returned once; only its hash is stored. */
export async function createInvite(
	db: Db,
	scope: GroupScope,
	options: { days: number; maxUses: number | null }
): Promise<{ token: string; expiresAt: Date }> {
	const token = generateToken();
	const expiresAt = new Date(Date.now() + options.days * 24 * 60 * 60 * 1000);
	await withContext(db, scope, (tx) =>
		tx.insert(invites).values({
			groupId: scope.groupId,
			tokenHash: hashToken(token),
			createdBy: scope.userId,
			expiresAt,
			maxUses: options.maxUses
		})
	);
	return { token, expiresAt };
}

/** Invitations that still work, newest first. */
export async function listInvites(db: Db, scope: GroupScope): Promise<InviteSummary[]> {
	return withContext(db, scope, (tx) =>
		tx
			.select({
				id: invites.id,
				expiresAt: invites.expiresAt,
				maxUses: invites.maxUses,
				uses: invites.uses,
				createdAt: invites.createdAt
			})
			.from(invites)
			.where(
				and(
					eq(invites.groupId, scope.groupId),
					sql`${invites.revokedAt} is null`,
					sql`${invites.expiresAt} > now()`,
					sql`(${invites.maxUses} is null or ${invites.uses} < ${invites.maxUses})`
				)
			)
			.orderBy(desc(invites.createdAt))
	);
}

/** Withdraws an invitation: the link and the QR code stop working at once. */
export async function revokeInvite(db: Db, scope: GroupScope, id: string): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.update(invites)
			.set({ revokedAt: new Date() })
			.where(and(eq(invites.groupId, scope.groupId), eq(invites.id, id)))
			.returning({ id: invites.id })
	);
	return rows.length > 0;
}

/**
 * The group behind a subdomain, if the signed-in user is in it or waiting to
 * get in; null otherwise, whether or not the group exists.
 */
export async function groupForMember(
	db: Db,
	groupId: string,
	userId: string
): Promise<(MyGroup & { requireApproval: boolean }) | null> {
	const rows = await withContext(db, { groupId, userId }, (tx) =>
		tx
			.select({
				id: groups.id,
				slug: groups.slug,
				name: groups.name,
				requireApproval: groups.requireApproval,
				role: memberships.role,
				status: memberships.status
			})
			.from(groups)
			.innerJoin(memberships, eq(memberships.groupId, groups.id))
			.where(and(eq(groups.id, groupId), eq(memberships.userId, userId)))
	);
	return rows[0] ?? null;
}
