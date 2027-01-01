// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * JSON exports of one account or one group.
 *
 * Every query runs with the signed-in user's context. Account content is limited
 * to that user; a group export stops before reading group content unless the
 * user is an active owner or admin.
 */

import { and, asc, eq, sql, type SQL } from 'drizzle-orm';
import type { Db, Tx } from './client.ts';
import { selectBuildingInfo, type BuildingInfo } from './building-info.ts';
import { withContext } from './context.ts';
import { listPasskeys } from './passkeys.ts';
import {
	listMyGroups,
	type GroupType,
	type Member,
	type MemberStatus,
	type MyGroup,
	type Role,
	type GroupScope
} from './groups.ts';
import type { Attendance } from './events.ts';
import type { ItemKind, ItemStatus } from './items.ts';
import { pollAnswers } from './polls.ts';
import type { SeenArea } from './seen.ts';
import type { ReactionKind } from './reactions.ts';
import type { ReportKind, ReportReason, ReportStatus } from './reports.ts';
import {
	actors,
	comments,
	eventAttendees,
	events,
	items,
	lastSeen,
	memberships,
	messages,
	polls,
	posts,
	reactions,
	reports,
	subgroupMembers,
	subgroups,
	users,
	groups
} from './schema.ts';

export interface AccountProfile {
	email: string;
	displayName: string | null;
	realName: string | null;
	locale: string;
	timeZone: string;
	createdAt: Date;
}

export interface AccountPasskey {
	name: string;
	createdAt: Date;
	lastUsedAt: Date | null;
}

export interface AccountPost {
	id: string;
	title: string;
	body: string;
	pinned: boolean;
	urgent: boolean;
	floor: string | null;
	createdAt: Date;
}

export interface AccountComment {
	id: string;
	postId: string;
	body: string;
	createdAt: Date;
}

/** A chat message; `floor` is null in the chat of the whole group. */
export interface AccountMessage {
	id: string;
	floor: string | null;
	body: string;
	editedAt: Date | null;
	createdAt: Date;
}

/** A report this person made. The text it is about is not kept with it. */
export interface AccountReport {
	id: string;
	kind: ReportKind;
	reason: ReportReason;
	explanation: string;
	status: ReportStatus;
	decisionReason: string | null;
	createdAt: Date;
	decidedAt: Date | null;
}

/** Moments as in the JSON of `app.my_activity()`: ISO 8601 text. */
export interface AccountActivity {
	events: {
		id: string;
		title: string;
		description: string;
		location: string;
		floor: string | null;
		startsAt: string;
		endsAt: string | null;
		canceledAt: string | null;
		createdAt: string;
		capacity: number | null;
	}[];
	attendance: {
		eventId: string;
		title: string;
		startsAt: string;
		status: Attendance;
		createdAt: string;
	}[];
	polls: {
		id: string;
		question: string;
		options: string[];
		multiple: boolean;
		floor: string | null;
		closesAt: string | null;
		closedAt: string | null;
		createdAt: string;
	}[];
	/** One's own answers; nobody else can see them. */
	votes: { pollId: string; question: string; answer: string }[];
	items: {
		id: string;
		kind: ItemKind;
		title: string;
		description: string;
		status: ItemStatus;
		returnBy: string | null;
		createdAt: string;
		updatedAt: string;
	}[];
	itemRequests: { itemId: string; title: string; message: string; createdAt: string }[];
}

export interface AccountGroup extends Partial<AccountActivity> {
	name: string;
	slug: string;
	role: Role;
	status: MemberStatus;
	/** Whether urgent messages of the group are also sent by e-mail; on by default. */
	urgentMail: boolean;
	/** Present only for an active membership. */
	unit?: string | null;
	floor?: string | null;
	posts?: AccountPost[];
	comments?: AccountComment[];
	messages?: AccountMessage[];
	reports?: AccountReport[];
	/** When the member last opened the board, the chat and the calendar. */
	lastSeen?: { area: SeenArea; seenAt: Date }[];
	/** The member's own reactions (a thumb or a heart) to messages on the board and in the chat. */
	reactions?: { on: 'post' | 'message'; messageId: string; kind: ReactionKind; createdAt: Date }[];
}

export interface AccountExport {
	profile: AccountProfile;
	passkeys: AccountPasskey[];
	groups: AccountGroup[];
}

export interface GroupPost extends AccountPost {
	authorName: string | null;
}

export interface GroupComment extends AccountComment {
	authorName: string | null;
}

export interface GroupMessage extends AccountMessage {
	authorName: string | null;
}

/** A report in the group, without who made it: that stays secret. */
export interface GroupReport extends AccountReport {
	postId: string | null;
	commentId: string | null;
	messageId: string | null;
	subjectCreatedAt: Date;
}

/** An activity, with how many people answered but not who. */
export interface GroupEvent {
	id: string;
	authorName: string | null;
	title: string;
	description: string;
	location: string;
	floor: string | null;
	startsAt: Date;
	endsAt: Date | null;
	canceledAt: Date | null;
	createdAt: Date;
	capacity: number | null;
	going: number;
	maybe: number;
}

/** A poll; counts are null while it is open and this owner or admin has not voted. */
export interface GroupPoll {
	id: string;
	authorName: string | null;
	question: string;
	multiple: boolean;
	floor: string | null;
	closesAt: Date | null;
	closedAt: Date | null;
	createdAt: Date;
	voters: number | null;
	options: { label: string; votes: number | null }[];
}

/** A thing in the lending corner, without the requests: those are the owner's. */
export interface GroupItem {
	id: string;
	authorName: string | null;
	kind: ItemKind;
	title: string;
	description: string;
	status: ItemStatus;
	returnBy: string | null;
	createdAt: Date;
	updatedAt: Date;
}

export interface GroupExport {
	group: {
		name: string;
		slug: string;
		type: GroupType;
		requireApproval: boolean;
	};
	floors: { id: string; name: string }[];
	members: Member[];
	posts: GroupPost[];
	comments: GroupComment[];
	/** The chat of the whole group, and of the floors this owner or admin is on. */
	messages: GroupMessage[];
	reports: GroupReport[];
	/** Activities and polls likewise: of the whole group, and of the floors this person is on. */
	events: GroupEvent[];
	polls: GroupPoll[];
	items: GroupItem[];
	/** The page about the building; null if nobody has filled it in. */
	buildingInfo: BuildingInfo | null;
}

interface PostRow extends AccountPost {
	actorId: string;
}

interface CommentRow extends AccountComment {
	actorId: string;
}

async function selectPosts(tx: Tx, groupId: string, actorId?: string): Promise<PostRow[]> {
	return tx
		.select({
			id: posts.id,
			actorId: posts.authorActorId,
			title: posts.title,
			body: posts.body,
			pinned: posts.pinned,
			urgent: posts.urgent,
			floor: subgroups.name,
			createdAt: posts.createdAt
		})
		.from(posts)
		.leftJoin(subgroups, eq(subgroups.id, posts.subgroupId))
		.where(
			and(
				eq(posts.groupId, groupId),
				actorId === undefined ? undefined : eq(posts.authorActorId, actorId)
			)
		)
		.orderBy(asc(posts.createdAt), asc(posts.id));
}

async function selectComments(tx: Tx, groupId: string, actorId?: string): Promise<CommentRow[]> {
	return tx
		.select({
			id: comments.id,
			actorId: comments.authorActorId,
			postId: comments.postId,
			body: comments.body,
			createdAt: comments.createdAt
		})
		.from(comments)
		.where(
			and(
				eq(comments.groupId, groupId),
				actorId === undefined ? undefined : eq(comments.authorActorId, actorId)
			)
		)
		.orderBy(asc(comments.createdAt), asc(comments.id));
}

async function selectMyMessages(tx: Tx): Promise<AccountMessage[]> {
	const rows = await tx.execute<{
		id: string;
		floor: string | null;
		body: string;
		edited_at: string | Date | null;
		created_at: string | Date;
	}>(sql`select id, floor, body, edited_at, created_at from app.my_messages()`);
	return rows.map(({ id, floor, body, edited_at, created_at }) => ({
		id,
		floor,
		body,
		editedAt: edited_at === null ? null : new Date(edited_at),
		createdAt: new Date(created_at)
	}));
}

/** Never selects who reported; the app role may not read that column. */
async function selectReports(tx: Tx, groupId: string, which?: SQL): Promise<GroupReport[]> {
	const rows = await tx
		.select({
			id: reports.id,
			kind: reports.subjectKind,
			postId: reports.postId,
			commentId: reports.commentId,
			messageId: reports.messageId,
			subjectCreatedAt: reports.subjectCreatedAt,
			reason: reports.reason,
			explanation: reports.explanation,
			status: reports.status,
			decisionReason: reports.decisionReason,
			createdAt: reports.createdAt,
			decidedAt: reports.decidedAt
		})
		.from(reports)
		.where(and(eq(reports.groupId, groupId), which))
		.orderBy(asc(reports.createdAt), asc(reports.id));
	return rows.map((row) => ({
		...row,
		kind: row.kind as GroupReport['kind'],
		reason: row.reason as ReportReason,
		status: row.status as ReportStatus
	}));
}

async function authorNames(tx: Tx, actorIds: string[]): Promise<Map<string, string | null>> {
	if (!actorIds.length) return new Map();
	const ids = JSON.stringify([...new Set(actorIds)]);
	const rows = await tx.execute<{ actor_id: string; display_name: string | null }>(
		sql`select actor_id, display_name from app.author_names(
			array(select value::uuid from jsonb_array_elements_text(${ids}::text::jsonb)))`
	);
	return new Map(rows.map((row) => [row.actor_id, row.display_name]));
}

async function exportAccountGroup(db: Db, userId: string, group: MyGroup): Promise<AccountGroup> {
	return withContext(db, { groupId: group.id, userId }, async (tx) => {
		const [membership] = await tx
			.select({
				unit: memberships.unit,
				role: memberships.role,
				status: memberships.status,
				urgentMail: memberships.urgentMail
			})
			.from(memberships)
			.where(and(eq(memberships.groupId, group.id), eq(memberships.userId, userId)));
		const base: AccountGroup = {
			name: group.name,
			slug: group.slug,
			role: membership?.role ?? group.role,
			status: membership?.status ?? group.status,
			urgentMail: membership?.urgentMail ?? true
		};
		if (membership?.status !== 'active') return base;

		const floorRows = await tx
			.select({ name: subgroups.name })
			.from(subgroupMembers)
			.innerJoin(subgroups, eq(subgroups.id, subgroupMembers.subgroupId))
			.where(
				and(
					eq(subgroupMembers.groupId, group.id),
					eq(subgroupMembers.userId, userId),
					eq(subgroups.kind, 'floor')
				)
			)
			.orderBy(asc(subgroups.position), asc(subgroups.name))
			.limit(1);
		const [actor] = await tx
			.select({ id: actors.id })
			.from(actors)
			.where(eq(actors.userId, userId));
		const postRows = actor ? await selectPosts(tx, group.id, actor.id) : [];
		const commentRows = actor ? await selectComments(tx, group.id, actor.id) : [];
		const reportRows = await selectReports(tx, group.id, sql`app.reported_by_me(${reports.id})`);
		const [activity] = await tx.execute<{ data: AccountActivity }>(
			sql`select app.my_activity() as data`
		);
		const seenRows = await tx
			.select({ area: lastSeen.area, seenAt: lastSeen.seenAt })
			.from(lastSeen)
			.orderBy(asc(lastSeen.area));
		const reactionRows = await tx
			.select({
				postId: reactions.postId,
				messageId: reactions.messageId,
				kind: reactions.kind,
				createdAt: reactions.createdAt
			})
			.from(reactions)
			.orderBy(asc(reactions.createdAt), asc(reactions.id));
		return {
			...base,
			...activity!.data,
			lastSeen: seenRows,
			reactions: reactionRows.map((r) => ({
				on: r.postId ? ('post' as const) : ('message' as const),
				messageId: (r.postId ?? r.messageId)!,
				kind: r.kind,
				createdAt: r.createdAt
			})),
			unit: membership.unit,
			floor: floorRows[0]?.name ?? null,
			posts: postRows.map(({ id, title, body, pinned, urgent, floor, createdAt }) => ({
				id,
				title,
				body,
				pinned,
				urgent,
				floor,
				createdAt
			})),
			comments: commentRows.map(({ id, postId, body, createdAt }) => ({
				id,
				postId,
				body,
				createdAt
			})),
			messages: await selectMyMessages(tx),
			reports: reportRows.map(
				({ id, kind, reason, explanation, status, decisionReason, createdAt, decidedAt }) => ({
					id,
					kind,
					reason,
					explanation,
					status,
					decisionReason,
					createdAt,
					decidedAt
				})
			)
		};
	});
}

/** Everything the signed-in user can download about their own account. */
export async function exportAccount(db: Db, userId: string): Promise<AccountExport> {
	const profileRows = await withContext(db, { userId }, (tx) =>
		tx
			.select({
				email: users.email,
				displayName: users.displayName,
				realName: users.realName,
				locale: users.locale,
				timeZone: users.timeZone,
				createdAt: users.createdAt
			})
			.from(users)
			.where(eq(users.id, userId))
	);
	const profile = profileRows[0];
	if (!profile) throw new Error('Account not found');
	const passkeys = (await listPasskeys(db, userId)).map(({ name, createdAt, lastUsedAt }) => ({
		name,
		createdAt,
		lastUsedAt
	}));
	const memberships = await listMyGroups(db, userId);
	const accountGroups: AccountGroup[] = [];
	for (const group of memberships) accountGroups.push(await exportAccountGroup(db, userId, group));
	return { profile, passkeys, groups: accountGroups };
}

/** The whole group for an active owner or admin; null for everybody else. */
export async function exportGroup(db: Db, scope: GroupScope): Promise<GroupExport | null> {
	return withContext(db, scope, async (tx) => {
		const [membership] = await tx
			.select({ role: memberships.role, status: memberships.status })
			.from(memberships)
			.where(and(eq(memberships.groupId, scope.groupId), eq(memberships.userId, scope.userId)));
		if (
			!membership ||
			membership.status !== 'active' ||
			(membership.role !== 'owner' && membership.role !== 'admin')
		) {
			return null;
		}

		const [group] = await tx
			.select({
				name: groups.name,
				slug: groups.slug,
				type: groups.type,
				requireApproval: groups.requireApproval
			})
			.from(groups)
			.where(eq(groups.id, scope.groupId));
		if (!group) return null;
		const floors = await tx
			.select({ id: subgroups.id, name: subgroups.name })
			.from(subgroups)
			.where(and(eq(subgroups.groupId, scope.groupId), eq(subgroups.kind, 'floor')))
			.orderBy(asc(subgroups.position), asc(subgroups.name));
		const memberRows = await tx.execute<{
			user_id: string;
			display_name: string | null;
			role: Role;
			status: MemberStatus;
			unit: string | null;
			joined_at: string | Date;
			subgroups: string[];
		}>(sql`select * from app.group_members()`);
		const members: Member[] = memberRows.map((row) => ({
			userId: row.user_id,
			displayName: row.display_name,
			role: row.role,
			status: row.status,
			unit: row.unit,
			joinedAt: new Date(row.joined_at),
			subgroups: row.subgroups
		}));
		const postRows = await selectPosts(tx, scope.groupId);
		const commentRows = await selectComments(tx, scope.groupId);
		// Row Level Security leaves out the chats of floors this person is not on.
		const messageRows = await tx
			.select({
				id: messages.id,
				actorId: messages.authorActorId,
				floor: subgroups.name,
				body: messages.body,
				editedAt: messages.editedAt,
				createdAt: messages.createdAt
			})
			.from(messages)
			.leftJoin(subgroups, eq(subgroups.id, messages.subgroupId))
			.where(eq(messages.groupId, scope.groupId))
			.orderBy(asc(messages.createdAt), asc(messages.id));
		const count = (status: Attendance) =>
			sql<number>`(select count(*)::int from ${eventAttendees} ea where ea.event_id = ${events}.id and ea.status = ${status})`;
		const eventRows = await tx
			.select({
				id: events.id,
				actorId: events.authorActorId,
				title: events.title,
				description: events.description,
				location: events.location,
				floor: subgroups.name,
				startsAt: events.startsAt,
				endsAt: events.endsAt,
				canceledAt: events.canceledAt,
				createdAt: events.createdAt,
				capacity: events.capacity,
				going: count('going'),
				maybe: count('maybe')
			})
			.from(events)
			.leftJoin(subgroups, eq(subgroups.id, events.subgroupId))
			.where(eq(events.groupId, scope.groupId))
			.orderBy(asc(events.createdAt), asc(events.id));
		const pollRows = await tx
			.select({
				id: polls.id,
				actorId: polls.authorActorId,
				question: polls.question,
				multiple: polls.multiple,
				floor: subgroups.name,
				closesAt: polls.closesAt,
				closedAt: polls.closedAt,
				createdAt: polls.createdAt
			})
			.from(polls)
			.leftJoin(subgroups, eq(subgroups.id, polls.subgroupId))
			.where(eq(polls.groupId, scope.groupId))
			.orderBy(asc(polls.createdAt), asc(polls.id));
		const answers = await pollAnswers(
			tx,
			pollRows.map((row) => row.id)
		);
		const itemRows = await tx
			.select({
				id: items.id,
				actorId: items.ownerActorId,
				kind: items.kind,
				title: items.title,
				description: items.description,
				status: items.status,
				returnBy: items.returnBy,
				createdAt: items.createdAt,
				updatedAt: items.updatedAt
			})
			.from(items)
			.where(eq(items.groupId, scope.groupId))
			.orderBy(asc(items.createdAt), asc(items.id));
		const names = await authorNames(
			tx,
			[...postRows, ...commentRows, ...messageRows, ...eventRows, ...pollRows, ...itemRows].map(
				(row) => row.actorId
			)
		);
		return {
			group,
			floors,
			members,
			posts: postRows.map(({ actorId, ...row }) => ({
				...row,
				authorName: names.get(actorId) ?? null
			})),
			comments: commentRows.map(({ actorId, ...row }) => ({
				...row,
				authorName: names.get(actorId) ?? null
			})),
			messages: messageRows.map(({ actorId, ...row }) => ({
				...row,
				authorName: names.get(actorId) ?? null
			})),
			reports: await selectReports(tx, scope.groupId),
			events: eventRows.map(({ actorId, ...row }) => ({
				...row,
				authorName: names.get(actorId) ?? null
			})),
			polls: pollRows.map(({ actorId, ...row }) => ({
				...row,
				authorName: names.get(actorId) ?? null,
				voters: answers.get(row.id)?.voters ?? null,
				options: (answers.get(row.id)?.options ?? []).map(({ label, votes }) => ({ label, votes }))
			})),
			items: itemRows.map(({ actorId, ...row }) => ({
				...row,
				authorName: names.get(actorId) ?? null
			})),
			buildingInfo: await selectBuildingInfo(tx, scope.groupId)
		};
	});
}
