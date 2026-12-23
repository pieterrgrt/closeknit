// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Polls with a secret vote.
 *
 * The app role cannot read who voted what; see `poll_votes` in schema.ts. Counts
 * come from `app.poll_results()`: once one has voted, or the poll is closed.
 */

import { and, asc, desc, eq, inArray, sql, type SQL } from 'drizzle-orm';
import type { Db, Tx } from './client.ts';
import { callInContext as call, withContext } from './context.ts';
import { withAuthors, type Author } from './board.ts';
import type { GroupScope } from './groups.ts';
import { pollOptions, polls, pollVotes, subgroups } from './schema.ts';

export interface PollOption {
	id: string;
	label: string;
	/** Null while the count is not shown yet. */
	votes: number | null;
	/** Chosen by the signed-in user. */
	mine: boolean;
}

export interface Poll {
	id: string;
	author: Author;
	/** Made by the signed-in user. */
	mine: boolean;
	question: string;
	multiple: boolean;
	/** The floor it is for, or null for the whole group. */
	subgroup: string | null;
	createdAt: Date;
	closesAt: Date | null;
	open: boolean;
	voted: boolean;
	/** How many people voted; null while the count is not shown yet. */
	voters: number | null;
	options: PollOption[];
}

export interface NewPoll {
	question: string;
	options: string[];
	multiple: boolean;
	closesAt: Date | null;
	subgroupId: string | null;
}

/** Most open polls in the list. */
export const OPEN_POLLS_MAX = 100;
/** Closed polls below them. */
export const CLOSED_POLLS_SHOWN = 20;

const isOpen = sql<boolean>`(${polls.closedAt} is null and (${polls.closesAt} is null or ${polls.closesAt} > now()))`;

const uuids = (ids: string[]): SQL =>
	sql`array(select value::uuid from jsonb_array_elements_text(${JSON.stringify(ids)}::text::jsonb))`;

/** The answers with their counts, per poll. Leaves out polls the user cannot see. */
export async function pollAnswers(
	tx: Tx,
	pollIds: string[]
): Promise<Map<string, { voters: number | null; options: PollOption[] }>> {
	const answers = new Map<string, { voters: number | null; options: PollOption[] }>();
	if (!pollIds.length) return answers;
	const results = await tx.execute<{
		poll_id: string;
		option_id: string;
		votes: number | null;
		voters: number | null;
	}>(sql`select * from app.poll_results(${uuids(pollIds)})`);
	const counts = new Map(results.map((r) => [r.option_id, r]));
	const own = new Set(
		// Only the signed-in user's own rows can be read.
		(await tx.select({ id: pollVotes.optionId }).from(pollVotes)).map((v) => v.id)
	);
	const options = await tx
		.select({ id: pollOptions.id, pollId: pollOptions.pollId, label: pollOptions.label })
		.from(pollOptions)
		.where(inArray(pollOptions.pollId, pollIds))
		.orderBy(asc(pollOptions.position));
	for (const { id, pollId, label } of options) {
		const count = counts.get(id);
		const poll = answers.get(pollId) ?? { voters: count?.voters ?? null, options: [] };
		poll.options.push({ id, label, votes: count?.votes ?? null, mine: own.has(id) });
		answers.set(pollId, poll);
	}
	return answers;
}

async function selectPolls(tx: Tx, where: SQL | undefined, limit: number): Promise<Poll[]> {
	const rows = await tx
		.select({
			id: polls.id,
			actorId: polls.authorActorId,
			question: polls.question,
			multiple: polls.multiple,
			subgroup: subgroups.name,
			createdAt: polls.createdAt,
			closesAt: polls.closesAt,
			open: isOpen
		})
		.from(polls)
		.leftJoin(subgroups, eq(subgroups.id, polls.subgroupId))
		.where(where)
		.orderBy(desc(polls.createdAt), desc(polls.id))
		.limit(limit);
	const answers = await pollAnswers(
		tx,
		rows.map((r) => r.id)
	);
	return (await withAuthors(tx, rows)).map((poll) => {
		const { voters, options } = answers.get(poll.id) ?? { voters: null, options: [] };
		return { ...poll, voters, options, voted: options.some((o) => o.mine) };
	});
}

/**
 * Open polls and the last closed ones, both newest first. `before` is the last
 * closed poll of the page before; `next` is the `before` of the next page.
 */
export async function listPolls(
	db: Db,
	scope: GroupScope,
	options: { subgroupId?: string | null; before?: string | null } = {}
): Promise<{ open: Poll[]; closed: Poll[]; next: string | null }> {
	return withContext(db, scope, async (tx) => {
		const shown = and(
			eq(polls.groupId, scope.groupId),
			options.subgroupId ? eq(polls.subgroupId, options.subgroupId) : undefined
		);
		const { before } = options;
		const older = before
			? sql`(${polls.createdAt}, ${polls.id}) < (select b.created_at, b.id from polls b where b.id = ${before})`
			: undefined;
		const page = await selectPolls(
			tx,
			and(shown, sql`not ${isOpen}`, older),
			CLOSED_POLLS_SHOWN + 1
		);
		const closed = page.slice(0, CLOSED_POLLS_SHOWN);
		return {
			open: before ? [] : await selectPolls(tx, and(shown, isOpen), OPEN_POLLS_MAX),
			closed,
			next: page.length > CLOSED_POLLS_SHOWN ? closed.at(-1)!.id : null
		};
	});
}

/**
 * Starts a poll. Throws 42501 without the right to (or a floor one is not on),
 * 22023 for the wrong number of answers, doubles or a closing time that is past or
 * more than a year ahead, and 23514 if a text is too long.
 */
export async function createPoll(db: Db, scope: GroupScope, poll: NewPoll): Promise<string> {
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{
			id: string;
		}>(sql`select app.create_poll(${poll.subgroupId}::uuid, ${poll.question},
			array(select value from jsonb_array_elements_text(${JSON.stringify(poll.options)}::text::jsonb)
				with ordinality o(value, n) order by n),
			${poll.multiple}, ${poll.closesAt?.toISOString() ?? null}::timestamptz) as id`)
	);
	return rows[0]!.id;
}

/** Votes, in place of what one voted before. False if that is not possible (any more). */
export function vote(
	db: Db,
	scope: GroupScope,
	pollId: string,
	optionIds: string[]
): Promise<boolean> {
	return call(db, scope, sql`app.vote(${pollId}::uuid, ${uuids(optionIds)})`);
}

/** Closes a poll early; the result stays. False without the right to. */
export function closePoll(db: Db, scope: GroupScope, pollId: string): Promise<boolean> {
	return call(db, scope, sql`app.close_poll(${pollId}::uuid)`);
}

/** Deletes a poll with its votes, for good. False without the right to. */
export function deletePoll(db: Db, scope: GroupScope, pollId: string): Promise<boolean> {
	return call(db, scope, sql`app.delete_poll(${pollId}::uuid)`);
}
