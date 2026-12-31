// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The lending corner: things to borrow or to have, and who asked for them.
 *
 * A request is between the owner of the thing and who asked; the policy on
 * `item_requests` keeps it from everybody else, admins included.
 */

import { and, asc, desc, eq, ilike, inArray, or, sql, type SQL } from 'drizzle-orm';
import type { Db, Tx } from './client.ts';
import { callInContext as call, withContext } from './context.ts';
import { withAuthors, type Author } from './board.ts';
import type { GroupScope } from './groups.ts';
import { itemRequests, items } from './schema.ts';
import { likePattern } from './search.ts';

export type ItemKind = 'lend' | 'give';
export type ItemStatus = 'available' | 'reserved' | 'lent' | 'gone';

export interface Item {
	id: string;
	/** Who it belongs to. */
	author: Author;
	/** Belongs to the signed-in user. */
	mine: boolean;
	kind: ItemKind;
	title: string;
	description: string;
	status: ItemStatus;
	/** False once the owner has left the group: nobody would read a request. */
	ownerActive: boolean;
	createdAt: Date;
	/** When the owner last changed the title or description; null until then. */
	editedAt: Date | null;
	/** The agreed day it should come back (`YYYY-MM-DD`), while lent; null when none. */
	returnBy: string | null;
	/** The signed-in user asked for it. */
	requested: boolean;
	/** How many people asked; only for the owner, otherwise null. */
	requestCount: number | null;
}

export interface ItemRequest {
	id: string;
	author: Author;
	mine: boolean;
	message: string;
	createdAt: Date;
}

export interface NewItem {
	kind: ItemKind;
	title: string;
	description: string;
}

/** A thing on loan, from the view of who borrowed it or who lent it out. */
export interface ItemLoan {
	id: string;
	title: string;
	returnBy: string | null;
}

/** Most things in the list. */
export const ITEMS_MAX = 200;

/** The policy on `actors` shows only the signed-in user's own. */
const isOwn = sql`${items.ownerActorId} in (select a.id from actors a)`;

/** Shown in the group; what is gone only to its owner, for thirty days. */
const listed = sql`(${items.status} <> 'gone' or (${isOwn} and ${items.updatedAt} > now() - interval '30 days'))`;

/** Its own page stays open to its owner and who asked, so they can still delete and withdraw. */
const reachable = sql`(${items.status} <> 'gone' or ${isOwn} or exists (select 1 from ${itemRequests} r where r.item_id = ${items.id} and r.requester_actor_id in (select a.id from actors a)))`;

async function selectItems(tx: Tx, where: SQL | undefined, limit: number): Promise<Item[]> {
	const rows = await tx
		.select({
			id: items.id,
			actorId: items.ownerActorId,
			kind: items.kind,
			title: items.title,
			description: items.description,
			status: items.status,
			ownerActive: sql<boolean>`app.is_active_actor(${items.ownerActorId})`,
			createdAt: items.createdAt,
			editedAt: items.editedAt,
			returnBy: items.returnBy
		})
		.from(items)
		.where(where)
		.orderBy(sql`${items.status} <> 'available'`, desc(items.createdAt), desc(items.id))
		.limit(limit);
	if (!rows.length) return [];
	// The policy shows requests for one's own things, and one's own requests.
	const requests = await tx
		.select({ itemId: itemRequests.itemId, n: sql<number>`count(*)::int` })
		.from(itemRequests)
		.where(
			inArray(
				itemRequests.itemId,
				rows.map((r) => r.id)
			)
		)
		.groupBy(itemRequests.itemId);
	const perItem = new Map(requests.map((r) => [r.itemId, r.n]));
	return (await withAuthors(tx, rows)).map((item) => {
		const n = perItem.get(item.id) ?? 0;
		return { ...item, requested: !item.mine && n > 0, requestCount: item.mine ? n : null };
	});
}

/**
 * What is there to borrow or to have, available first, newest first. With `mine`
 * everything of the signed-in user, also what has been gone for long.
 * With `q`, only things whose name or description holds that text.
 */
export async function listItems(
	db: Db,
	scope: GroupScope,
	options: { kind?: ItemKind | null; mine?: boolean; q?: string | null } = {}
): Promise<Item[]> {
	const term = options.q?.trim() ?? '';
	const matches = term
		? or(ilike(items.title, likePattern(term)), ilike(items.description, likePattern(term)))
		: undefined;
	return withContext(db, scope, (tx) =>
		selectItems(
			tx,
			and(
				eq(items.groupId, scope.groupId),
				options.mine ? isOwn : listed,
				options.kind ? eq(items.kind, options.kind) : undefined,
				matches
			),
			ITEMS_MAX
		)
	);
}

/**
 * One thing, also when it is gone for its owner and who asked for it, with the requests the signed-in user may read: all of them for its
 * owner, otherwise only their own. Null if there is none to see.
 */
export async function getItem(
	db: Db,
	scope: GroupScope,
	itemId: string
): Promise<{ item: Item; requests: ItemRequest[] } | null> {
	return withContext(db, scope, async (tx) => {
		const [item] = await selectItems(
			tx,
			and(eq(items.groupId, scope.groupId), eq(items.id, itemId), reachable),
			1
		);
		if (!item) return null;
		const rows = await tx
			.select({
				id: itemRequests.id,
				actorId: itemRequests.requesterActorId,
				message: itemRequests.message,
				createdAt: itemRequests.createdAt
			})
			.from(itemRequests)
			.where(and(eq(itemRequests.groupId, scope.groupId), eq(itemRequests.itemId, itemId)))
			.orderBy(asc(itemRequests.createdAt), asc(itemRequests.id));
		return { item, requests: await withAuthors(tx, rows) };
	});
}

/** Puts a thing in the lending corner. Throws 23514 if a text is too long. */
export async function createItem(db: Db, scope: GroupScope, item: NewItem): Promise<string> {
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{ id: string }>(
			sql`select app.create_item(${item.kind}, ${item.title}, ${item.description}) as id`
		)
	);
	return rows[0]!.id;
}

/** Changes the title and description of one's own thing, for good; false if there is none, or no right to. */
export function updateItem(
	db: Db,
	scope: GroupScope,
	itemId: string,
	item: { title: string; description: string }
): Promise<boolean> {
	return call(db, scope, sql`app.update_item(${itemId}::uuid, ${item.title}, ${item.description})`);
}

/**
 * Only for the owner of the thing; false for anybody else. `returnBy` is the day
 * it should come back while lent; null clears it, and without the status lent it
 * is ignored.
 */
export function setItemStatus(
	db: Db,
	scope: GroupScope,
	itemId: string,
	status: ItemStatus,
	returnBy: string | null = null
): Promise<boolean> {
	return call(db, scope, sql`app.set_item_status(${itemId}::uuid, ${status}, ${returnBy}::date)`);
}

/** What the signed-in user borrowed (lent to them) and what they lent out, while lent. */
export async function listMyLoans(
	db: Db,
	scope: GroupScope
): Promise<{ borrowed: ItemLoan[]; lent: ItemLoan[] }> {
	return withContext(db, scope, async (tx) => {
		const own = sql`${itemRequests.requesterActorId} in (select a.id from actors a)`;
		const order = sql`${items.returnBy} asc nulls last, ${items.title} asc, ${items.id} asc`;
		const borrowed = await tx
			.select({ id: items.id, title: items.title, returnBy: items.returnBy })
			.from(items)
			.innerJoin(itemRequests, eq(itemRequests.itemId, items.id))
			.where(
				and(
					eq(items.groupId, scope.groupId),
					eq(itemRequests.groupId, scope.groupId),
					eq(items.status, 'lent'),
					own
				)
			)
			.orderBy(order);
		const lent = await tx
			.select({ id: items.id, title: items.title, returnBy: items.returnBy })
			.from(items)
			.where(and(eq(items.groupId, scope.groupId), eq(items.status, 'lent'), isOwn))
			.orderBy(order);
		return { borrowed, lent };
	});
}

/** Asks for a thing. False if it is not available, one's own, or already asked for. */
export function requestItem(
	db: Db,
	scope: GroupScope,
	itemId: string,
	message: string
): Promise<boolean> {
	return call(db, scope, sql`app.request_item(${itemId}::uuid, ${message})`);
}

/** Takes one's own request back; false if there is none. */
export function withdrawRequest(db: Db, scope: GroupScope, itemId: string): Promise<boolean> {
	return call(db, scope, sql`app.withdraw_request(${itemId}::uuid)`);
}

/** Deletes a thing with its requests, for good. For its owner, and owners and admins of the group. */
export function deleteItem(db: Db, scope: GroupScope, itemId: string): Promise<boolean> {
	return call(db, scope, sql`app.delete_item(${itemId}::uuid)`);
}
