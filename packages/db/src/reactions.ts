// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Reactions to a message on the board or in the chat: a thumb or a heart, one of each
 * per member and message. The page shows how many, never who. A message for a floor
 * the member is not on has no count and takes no reaction.
 */

import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { callInContext as call, withContext } from './context.ts';
import type { GroupScope } from './groups.ts';

export const REACTION_KINDS = ['thumb', 'heart'] as const;
export type ReactionKind = (typeof REACTION_KINDS)[number];

export type ReactionTarget = 'post' | 'message';

/** What one message has: how many of each kind, and which the signed-in member gave. */
export interface Reactions {
	counts: Record<ReactionKind, number>;
	mine: Record<ReactionKind, boolean>;
}

const none = (): Reactions => ({
	counts: { thumb: 0, heart: 0 },
	mine: { thumb: false, heart: false }
});

/** Sets or takes back one's reaction; false if the message is not there for this member. Raises 54000 when it is too fast. */
export function setReaction(
	db: Db,
	scope: GroupScope,
	target: ReactionTarget,
	id: string,
	kind: ReactionKind,
	on: boolean
): Promise<boolean> {
	return call(db, scope, sql`app.set_reaction(${target}, ${id}::uuid, ${kind}, ${on})`);
}

/** The reactions of the given messages; a message without any is in the map with zeros. */
export async function reactionsFor(
	db: Db,
	scope: GroupScope,
	target: ReactionTarget,
	ids: string[]
): Promise<Map<string, Reactions>> {
	const result = new Map(ids.map((id) => [id, none()]));
	if (!ids.length) return result;
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{ target_id: string; kind: ReactionKind; n: number; mine: boolean }>(
			sql`select target_id, kind, n, mine from app.reaction_counts(${target},
				array(select value::uuid from jsonb_array_elements_text(${JSON.stringify(ids)}::text::jsonb)))`
		)
	);
	for (const row of rows) {
		const entry = result.get(row.target_id);
		if (!entry) continue;
		entry.counts[row.kind] = Number(row.n);
		entry.mine[row.kind] = row.mine;
	}
	return result;
}
