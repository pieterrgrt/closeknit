// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * What is new since the member was last on a page: only a count and a moment, kept
 * for the member alone. Nobody else sees when someone looked.
 *
 * The count follows what the member may read (Row Level Security on posts, messages and
 * events), so what is for another floor is not counted and does not show in a number.
 */

import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { withContext } from './context.ts';
import type { GroupScope } from './groups.ts';

export type SeenArea = 'board' | 'chat' | 'calendar';

/** The count stops here: `UNSEEN_MAX` means "that many or more". */
export const UNSEEN_MAX = 10;

export type UnseenCounts = Record<SeenArea, number>;

/**
 * Notes that the member opens this area now. Answers when they were there before, or
 * when they joined if that was never: what came later is new. Null without an active
 * membership.
 */
export async function markSeen(db: Db, scope: GroupScope, area: SeenArea): Promise<Date | null> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ before: Date | string | null }>(
			sql`select app.mark_seen(${area}) as before`
		);
		const before = rows[0]?.before;
		return before ? new Date(before) : null;
	});
}

/** New on the board, in the chat and in the calendar, each up to `UNSEEN_MAX`. */
export async function unseenCounts(db: Db, scope: GroupScope): Promise<UnseenCounts> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ area: SeenArea; n: number }>(
			sql`select area, n from app.unseen_counts()`
		);
		const counts: UnseenCounts = { board: 0, chat: 0, calendar: 0 };
		for (const { area, n } of rows) counts[area] = Math.min(Number(n), UNSEEN_MAX);
		return counts;
	});
}
