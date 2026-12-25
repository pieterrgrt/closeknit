// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * What changed since a member last looked: the notice board, the chat and the
 * calendar. The database decides what an area may count; see `last_seen` and
 * `app.unseen_counts()` in migration 0017.
 */

import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { withContext } from './context.ts';
import type { GroupScope } from './groups.ts';

export const UNSEEN_AREAS = ['board', 'chat', 'calendar'] as const;
export type Area = (typeof UNSEEN_AREAS)[number];
export type UnseenCounts = Record<Area, number>;

/**
 * Marks an area as seen at this moment and answers the time from before this
 * visit, for marking what is new on the page itself.
 */
export async function markSeen(db: Db, scope: GroupScope, area: Area): Promise<Date> {
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{ since: string | Date }>(sql`select app.mark_seen(${area}) as since`)
	);
	return new Date(rows[0]!.since);
}

/** New readable items per area, since the last visit to that area. */
export async function unseenCounts(db: Db, scope: GroupScope): Promise<UnseenCounts> {
	const counts: UnseenCounts = { board: 0, chat: 0, calendar: 0 };
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{ area: string; unseen: number }>(sql`select area, unseen from app.unseen_counts()`)
	);
	for (const row of rows) {
		if ((UNSEEN_AREAS as readonly string[]).includes(row.area)) {
			counts[row.area as Area] = Number(row.unseen);
		}
	}
	return counts;
}
