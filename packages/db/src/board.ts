// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The notice board: messages and replies.
 *
 * Every call runs in the context of the group and the signed-in user. Row Level
 * Security decides who may write, pin and delete; see the policies in schema.ts.
 */

import { and, asc, count, desc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import type { AnyPgColumn } from 'drizzle-orm/pg-core';
import type { Db, Tx } from './client.ts';
import { callInContext as call, withContext } from './context.ts';
import type { GroupScope } from './groups.ts';
import { comments, posts, subgroups } from './schema.ts';
import { likePattern } from './search.ts';

/** Whether the signed-in user wrote it; the policy on `actors` shows no other actor. */
export const isMine = (author: AnyPgColumn): SQL =>
	sql`${author} in (select a.id from actors a where a.user_id = app.current_user_id())`;

/** Who wrote something. Without a name if they never gave one. */
export interface Author {
	name: string | null;
	/** House number; null for someone who left the group. */
	unit: string | null;
}

export interface Post {
	id: string;
	author: Author;
	/** Written by the signed-in user. */
	mine: boolean;
	title: string;
	body: string;
	pinned: boolean;
	urgent: boolean;
	/** The floor it is for, or null for the whole group. */
	subgroup: string | null;
	createdAt: Date;
	/** When the author last changed the title or text; null until then. */
	editedAt: Date | null;
	commentCount: number;
}

export interface Comment {
	id: string;
	author: Author;
	mine: boolean;
	body: string;
	createdAt: Date;
	/** When the author last changed the text; null until then. */
	editedAt: Date | null;
}

export interface NewPost {
	title: string;
	body: string;
	subgroupId: string | null;
	/** Whoever it is for gets an e-mail at once; see `claimUrgentMail()`. */
	urgent?: boolean;
}

/** Messages per page of the board. */
export const BOARD_PAGE = 20;

export async function myActor(tx: Tx): Promise<string> {
	const rows = await tx.execute<{ id: string }>(sql`select app.my_actor() as id`);
	return rows[0]!.id;
}

/** Puts names to the actors of a list of rows, and marks the signed-in user's own. */
export async function withAuthors<T extends { actorId: string }>(
	tx: Tx,
	rows: T[]
): Promise<(Omit<T, 'actorId'> & { author: Author; mine: boolean })[]> {
	if (!rows.length) return [];
	const ids = JSON.stringify([...new Set(rows.map((r) => r.actorId))]);
	const names = await tx.execute<{ actor_id: string; display_name: string | null; unit: string }>(
		sql`select * from app.author_names(
			array(select value::uuid from jsonb_array_elements_text(${ids}::text::jsonb)))`
	);
	const authors = new Map(
		names.map((n) => [n.actor_id, { name: n.display_name, unit: n.unit || null }])
	);
	// The policy on `actors` shows only the signed-in user's own.
	const own = await tx.execute<{ id: string }>(sql`select id from actors`);
	return rows.map(({ actorId, ...row }) => ({
		...row,
		author: authors.get(actorId) ?? { name: null, unit: null },
		mine: own.some((a) => a.id === actorId)
	}));
}

async function selectPosts(tx: Tx, where: SQL | undefined, limit: number): Promise<Post[]> {
	const rows = await tx
		.select({
			id: posts.id,
			actorId: posts.authorActorId,
			title: posts.title,
			body: posts.body,
			pinned: posts.pinned,
			urgent: posts.urgent,
			subgroup: subgroups.name,
			createdAt: posts.createdAt,
			editedAt: posts.editedAt
		})
		.from(posts)
		.leftJoin(subgroups, eq(subgroups.id, posts.subgroupId))
		.where(where)
		.orderBy(desc(posts.createdAt), desc(posts.id))
		.limit(limit);
	if (!rows.length) return [];
	const counts = await tx
		.select({ postId: comments.postId, n: count() })
		.from(comments)
		.where(
			inArray(
				comments.postId,
				rows.map((r) => r.id)
			)
		)
		.groupBy(comments.postId);
	const perPost = new Map(counts.map((c) => [c.postId, c.n]));
	return (await withAuthors(tx, rows)).map((post) => ({
		...post,
		commentCount: perPost.get(post.id) ?? 0
	}));
}

/**
 * One page of the board, newest first. Pinned messages come apart, only with the
 * first page and whatever the floor. `before` is the last message of the page
 * before; `next` is the `before` of the next page, or null at the end.
 * With `q`, only messages whose title or text holds that text, and only for a
 * floor the signed-in user is on.
 */
export async function listPosts(
	db: Db,
	scope: GroupScope,
	options: { subgroupId?: string | null; before?: string | null; q?: string | null } = {}
): Promise<{ pinned: Post[]; posts: Post[]; next: string | null }> {
	const { subgroupId, before, q } = options;
	const term = q?.trim() ?? '';
	const matches = term
		? or(ilike(posts.title, likePattern(term)), ilike(posts.body, likePattern(term)))
		: undefined;
	const visible = term ? sql`app.sees_floor(${posts.subgroupId})` : undefined;
	return withContext(db, scope, async (tx) => {
		const inGroup = eq(posts.groupId, scope.groupId);
		const pinned = before
			? []
			: await selectPosts(tx, and(inGroup, eq(posts.pinned, true), matches, visible), BOARD_PAGE);
		const page = await selectPosts(
			tx,
			and(
				inGroup,
				eq(posts.pinned, false),
				subgroupId ? eq(posts.subgroupId, subgroupId) : undefined,
				before
					? sql`(${posts.createdAt}, ${posts.id}) < (select b.created_at, b.id from posts b where b.id = ${before})`
					: undefined,
				matches,
				visible
			),
			BOARD_PAGE + 1
		);
		const more = page.length > BOARD_PAGE;
		const shown = page.slice(0, BOARD_PAGE);
		return { pinned, posts: shown, next: more ? shown.at(-1)!.id : null };
	});
}

/** One message with its replies, oldest first; null if it is not in this group. */
export async function getPost(
	db: Db,
	scope: GroupScope,
	postId: string
): Promise<{ post: Post; comments: Comment[] } | null> {
	return withContext(db, scope, async (tx) => {
		const [post] = await selectPosts(
			tx,
			and(eq(posts.groupId, scope.groupId), eq(posts.id, postId)),
			1
		);
		if (!post) return null;
		const rows = await tx
			.select({
				id: comments.id,
				actorId: comments.authorActorId,
				body: comments.body,
				createdAt: comments.createdAt,
				editedAt: comments.editedAt
			})
			.from(comments)
			.where(and(eq(comments.groupId, scope.groupId), eq(comments.postId, postId)))
			.orderBy(asc(comments.createdAt), asc(comments.id));
		return { post, comments: await withAuthors(tx, rows) };
	});
}

/** Puts a message on the board. Throws 23503 if the floor is not in this group. */
export async function createPost(db: Db, scope: GroupScope, post: NewPost): Promise<string> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.insert(posts)
			.values({ ...post, groupId: scope.groupId, authorActorId: await myActor(tx) })
			.returning({ id: posts.id });
		return rows[0]!.id;
	});
}

/** Changes the title and text of one's own message, for good; false if there is none, or no right to. */
export function updatePost(
	db: Db,
	scope: GroupScope,
	postId: string,
	post: { title: string; body: string }
): Promise<boolean> {
	return call(db, scope, sql`app.update_post(${postId}::uuid, ${post.title}, ${post.body})`);
}

/**
 * The e-mail addresses an urgent message of the signed-in user goes to: the other
 * active members, or those of the floor it is for. Hands them out once; empty the
 * second time, and for anything that is not one's own urgent message.
 */
export async function claimUrgentMail(
	db: Db,
	scope: GroupScope,
	postId: string
): Promise<string[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ email: string }>(
			sql`select email from app.claim_urgent_mail(${postId}::uuid)`
		);
		return rows.map((r) => r.email);
	});
}

/** Changes the text of one's own reply, for good; false if there is none, or no right to. */
export function updateComment(
	db: Db,
	scope: GroupScope,
	commentId: string,
	body: string
): Promise<boolean> {
	return call(db, scope, sql`app.update_comment(${commentId}::uuid, ${body})`);
}

/** Replies to a message. Throws 23503 if the message is not (or no longer) in this group. */
export async function createComment(
	db: Db,
	scope: GroupScope,
	postId: string,
	body: string
): Promise<string> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.insert(comments)
			.values({ groupId: scope.groupId, postId, body, authorActorId: await myActor(tx) })
			.returning({ id: comments.id });
		return rows[0]!.id;
	});
}

/** Pins or unpins a message; false if there is none, or no right to. */
export async function setPinned(
	db: Db,
	scope: GroupScope,
	postId: string,
	pinned: boolean
): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.update(posts)
			.set({ pinned })
			.where(and(eq(posts.groupId, scope.groupId), eq(posts.id, postId)))
			.returning({ id: posts.id })
	);
	return rows.length > 0;
}

/**
 * Deletes one's own message with its replies, for good; false if there is none. That
 * of someone else goes through `removeWithReason()`.
 */
export async function deletePost(db: Db, scope: GroupScope, postId: string): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.delete(posts)
			.where(
				and(eq(posts.groupId, scope.groupId), eq(posts.id, postId), isMine(posts.authorActorId))
			)
			.returning({ id: posts.id })
	);
	return rows.length > 0;
}

/** Deletes one's own reply, for good; false if there is none. */
export async function deleteComment(
	db: Db,
	scope: GroupScope,
	postId: string,
	commentId: string
): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.delete(comments)
			.where(
				and(
					eq(comments.groupId, scope.groupId),
					eq(comments.postId, postId),
					eq(comments.id, commentId),
					isMine(comments.authorActorId)
				)
			)
			.returning({ id: comments.id })
	);
	return rows.length > 0;
}
