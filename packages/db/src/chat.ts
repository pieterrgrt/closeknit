// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The chat: one for the whole group and one per floor, for who is on that floor.
 *
 * Every call runs in the context of the group and the signed-in user. Row Level
 * Security decides who reads, writes and deletes; see `messages` in schema.ts.
 */

import { and, desc, eq, ilike, isNull, sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { callInContext as call, withContext } from './context.ts';
import { isMine, myActor, withAuthors, type Author } from './board.ts';
import type { GroupScope } from './groups.ts';
import { messages } from './schema.ts';
import { likePattern } from './search.ts';

export interface ChatMessage {
	id: string;
	author: Author;
	/** Sent by the signed-in user. */
	mine: boolean;
	body: string;
	createdAt: Date;
	/** When the author last changed the text; null until then. */
	editedAt: Date | null;
}

export interface ChatSearchResult extends ChatMessage {
	/** The floor the message belongs to, or null for the whole group. */
	subgroupId: string | null;
}

/** Messages per page of the chat. */
export const CHAT_PAGE = 50;

const inChat = (scope: GroupScope, subgroupId: string | null) =>
	and(
		eq(messages.groupId, scope.groupId),
		subgroupId ? eq(messages.subgroupId, subgroupId) : isNull(messages.subgroupId)
	);

/**
 * The newest page of a chat, oldest first so it reads down. `before` is the
 * oldest message of the page after; `next` is the `before` of the older page,
 * or null at the start. A floor chat of a floor you are not on is empty.
 */
export async function listMessages(
	db: Db,
	scope: GroupScope,
	subgroupId: string | null,
	before: string | null = null
): Promise<{ messages: ChatMessage[]; next: string | null }> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({
				id: messages.id,
				actorId: messages.authorActorId,
				body: messages.body,
				createdAt: messages.createdAt,
				editedAt: messages.editedAt
			})
			.from(messages)
			.where(
				and(
					inChat(scope, subgroupId),
					before
						? sql`(${messages.createdAt}, ${messages.id}) < (select b.created_at, b.id from messages b where b.id = ${before})`
						: undefined
				)
			)
			.orderBy(desc(messages.createdAt), desc(messages.id))
			.limit(CHAT_PAGE + 1);
		const more = rows.length > CHAT_PAGE;
		const shown = (await withAuthors(tx, rows.slice(0, CHAT_PAGE))).reverse();
		return { messages: shown, next: more ? shown[0]!.id : null };
	});
}

/**
 * Messages of the chats the signed-in user may read whose text holds `q`, newest
 * first. `before` is the last message of the page before; `next` is the `before`
 * of the older page, or null at the end. A message of a floor the user is not on
 * is never among them, also not for owners and admins.
 */
export async function searchMessages(
	db: Db,
	scope: GroupScope,
	q: string,
	before: string | null = null
): Promise<{ messages: ChatSearchResult[]; next: string | null }> {
	const term = q.trim();
	if (!term) return { messages: [], next: null };
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({
				id: messages.id,
				actorId: messages.authorActorId,
				body: messages.body,
				createdAt: messages.createdAt,
				editedAt: messages.editedAt,
				subgroupId: messages.subgroupId
			})
			.from(messages)
			.where(
				and(
					eq(messages.groupId, scope.groupId),
					ilike(messages.body, likePattern(term)),
					sql`app.sees_floor(${messages.subgroupId})`,
					before
						? sql`(${messages.createdAt}, ${messages.id}) < (select b.created_at, b.id from messages b where b.id = ${before})`
						: undefined
				)
			)
			.orderBy(desc(messages.createdAt), desc(messages.id))
			.limit(CHAT_PAGE + 1);
		const more = rows.length > CHAT_PAGE;
		const shown = await withAuthors(tx, rows.slice(0, CHAT_PAGE));
		return { messages: shown, next: more ? shown.at(-1)!.id : null };
	});
}

/**
 * Sends a message. Throws 42501 if you may not write in that chat (not on the
 * floor), 23503 if the floor is not in this group.
 */
export async function sendMessage(
	db: Db,
	scope: GroupScope,
	subgroupId: string | null,
	body: string
): Promise<string> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.insert(messages)
			.values({ groupId: scope.groupId, subgroupId, body, authorActorId: await myActor(tx) })
			.returning({ id: messages.id });
		return rows[0]!.id;
	});
}

/** Changes the text of one's own message, for good; false if there is none, or no right to. */
export function updateMessage(
	db: Db,
	scope: GroupScope,
	messageId: string,
	body: string
): Promise<boolean> {
	return call(db, scope, sql`app.update_message(${messageId}::uuid, ${body})`);
}

/**
 * Deletes one's own message, for good; false if there is none. That of someone else
 * goes through `removeWithReason()`.
 */
export async function deleteMessage(
	db: Db,
	scope: GroupScope,
	subgroupId: string | null,
	messageId: string
): Promise<boolean> {
	const rows = await withContext(db, scope, (tx) =>
		tx
			.delete(messages)
			.where(
				and(inChat(scope, subgroupId), eq(messages.id, messageId), isMine(messages.authorActorId))
			)
			.returning({ id: messages.id })
	);
	return rows.length > 0;
}
