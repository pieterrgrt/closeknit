// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The calendar: activities, and who comes.
 *
 * Reading is limited by the policies in schema.ts, writing goes through functions
 * in the database that check membership, role and floor.
 */

import { and, asc, desc, eq, inArray, isNull, sql, type SQL } from 'drizzle-orm';
import { generateToken, hashToken } from './auth.ts';
import type { Db, Tx } from './client.ts';
import { callInContext as call, withContext } from './context.ts';
import { withAuthors, type Author } from './board.ts';
import type { GroupScope } from './groups.ts';
import { calendarFeeds, eventAttendees, events, subgroups } from './schema.ts';

export type Attendance = 'going' | 'maybe';

export interface CalendarEvent {
	id: string;
	author: Author;
	/** Made by the signed-in user. */
	mine: boolean;
	title: string;
	description: string;
	location: string;
	startsAt: Date;
	endsAt: Date | null;
	canceled: boolean;
	past: boolean;
	/** The floor it is for, or null for the whole group. */
	subgroup: string | null;
	/** The series this activity is part of, or null for a one-off. */
	seriesId: string | null;
	/** Most people who can come, or null for no maximum. */
	capacity: number | null;
	createdAt: Date;
	/** When the author last changed the activity; null until then. */
	editedAt: Date | null;
	going: number;
	maybe: number;
	/** What the signed-in user answered. */
	attendance: Attendance | null;
}

export interface Attendee {
	author: Author;
	mine: boolean;
	status: Attendance;
}

export interface NewEvent {
	title: string;
	description: string;
	location: string;
	startsAt: Date;
	endsAt: Date | null;
	subgroupId: string | null;
	/** Most people who can come, or null for no maximum. */
	capacity: number | null;
}

/** A first activity and how often it comes back, through a last day. */
export interface NewEventSeries extends NewEvent {
	/** 1 for every week, 2 for every other week. */
	everyWeeks: 1 | 2;
	/** Last day (in Europe/Amsterdam) an occurrence may fall on: `2027-01-31`. */
	until: string;
}

/** One activity with how many activities its series has. */
export interface EventDetail extends CalendarEvent {
	seriesCount: number | null;
}

/** What the maker can change of an activity; the floor it is for stays as it is. */
export type EditedEvent = Omit<NewEvent, 'subgroupId'>;

/** Most activities in the list of what is to come. */
export const UPCOMING_MAX = 100;
/** Past activities per page, below it. */
export const PAST_SHOWN = 20;

const isPast = sql<boolean>`coalesce(${events.endsAt}, ${events.startsAt}) <= now()`;

async function selectEvents(
	tx: Tx,
	where: SQL | undefined,
	order: SQL[],
	limit: number
): Promise<CalendarEvent[]> {
	const rows = await tx
		.select({
			id: events.id,
			actorId: events.authorActorId,
			title: events.title,
			description: events.description,
			location: events.location,
			startsAt: events.startsAt,
			endsAt: events.endsAt,
			canceled: sql<boolean>`${events.canceledAt} is not null`,
			past: isPast,
			subgroup: subgroups.name,
			seriesId: events.seriesId,
			capacity: events.capacity,
			createdAt: events.createdAt,
			editedAt: events.editedAt
		})
		.from(events)
		.leftJoin(subgroups, eq(subgroups.id, events.subgroupId))
		.where(where)
		.orderBy(...order)
		.limit(limit);
	if (!rows.length) return [];
	const counts = await tx
		.select({
			eventId: eventAttendees.eventId,
			going: sql<number>`count(*) filter (where ${eventAttendees.status} = 'going')::int`,
			maybe: sql<number>`count(*) filter (where ${eventAttendees.status} = 'maybe')::int`,
			// The policy on `actors` shows only the signed-in user's own.
			own: sql<Attendance | null>`max(${eventAttendees.status}) filter (where ${eventAttendees.actorId} in (select a.id from actors a))`
		})
		.from(eventAttendees)
		.where(
			inArray(
				eventAttendees.eventId,
				rows.map((r) => r.id)
			)
		)
		.groupBy(eventAttendees.eventId);
	const perEvent = new Map(counts.map((c) => [c.eventId, c]));
	return (await withAuthors(tx, rows)).map((event) => {
		const count = perEvent.get(event.id);
		return {
			...event,
			going: count?.going ?? 0,
			maybe: count?.maybe ?? 0,
			attendance: count?.own ?? null
		};
	});
}

/**
 * What is to come, soonest first, and what is past, newest first in pages.
 * `before` is the last activity of the page before; `next` is the `before` of the
 * next page, or null at the end.
 */
export async function listEvents(
	db: Db,
	scope: GroupScope,
	options: { subgroupId?: string | null; before?: string | null } = {}
): Promise<{ upcoming: CalendarEvent[]; past: CalendarEvent[]; next: string | null }> {
	const { subgroupId, before } = options;
	return withContext(db, scope, async (tx) => {
		const shown = and(
			eq(events.groupId, scope.groupId),
			subgroupId ? eq(events.subgroupId, subgroupId) : undefined
		);
		const older = before
			? sql`(${events.startsAt}, ${events.id}) < (select b.starts_at, b.id from events b where b.id = ${before})`
			: undefined;
		const page = await selectEvents(
			tx,
			and(shown, isPast, older),
			[desc(events.startsAt), desc(events.id)],
			PAST_SHOWN + 1
		);
		const past = page.slice(0, PAST_SHOWN);
		return {
			upcoming: before
				? []
				: await selectEvents(
						tx,
						and(shown, sql`not (${isPast})`),
						[asc(events.startsAt), asc(events.id)],
						UPCOMING_MAX
					),
			past,
			next: page.length > PAST_SHOWN ? past.at(-1)!.id : null
		};
	});
}

/** One activity with who answered, in the order they did; null if there is none to see. */
export async function getEvent(
	db: Db,
	scope: GroupScope,
	eventId: string
): Promise<{ event: EventDetail; attendees: Attendee[] } | null> {
	return withContext(db, scope, async (tx) => {
		const [event] = await selectEvents(
			tx,
			and(eq(events.groupId, scope.groupId), eq(events.id, eventId)),
			[asc(events.id)],
			1
		);
		if (!event) return null;
		let seriesCount: number | null = null;
		if (event.seriesId) {
			const counted = await tx.execute<{ count: number }>(
				sql`select count(*)::int as count from public.events e
					where e.group_id = ${scope.groupId} and e.series_id = ${event.seriesId}`
			);
			seriesCount = counted[0]!.count;
		}
		const rows = await tx
			.select({ actorId: eventAttendees.actorId, status: eventAttendees.status })
			.from(eventAttendees)
			.where(and(eq(eventAttendees.groupId, scope.groupId), eq(eventAttendees.eventId, eventId)))
			.orderBy(asc(eventAttendees.createdAt), asc(eventAttendees.actorId));
		return { event: { ...event, seriesCount }, attendees: await withAuthors(tx, rows) };
	});
}

/**
 * Puts an activity in the calendar. Throws 42501 without the right to (or a floor
 * one is not on), 22023 if it starts in the past or more than a year ahead, and
 * 23514 if it ends before it starts, a text is too long or the maximum is out of range.
 */
export async function createEvent(db: Db, scope: GroupScope, event: NewEvent): Promise<string> {
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{
			id: string;
		}>(sql`select app.create_event(${event.subgroupId}::uuid, ${event.title},
			${event.description}, ${event.location}, ${event.startsAt.toISOString()}::timestamptz,
			${event.endsAt?.toISOString() ?? null}::timestamptz,
			${event.capacity}::integer) as id`)
	);
	return rows[0]!.id;
}

/**
 * Puts a series of activities in the calendar, every week or every other week.
 * Throws 42501 without the right to (or a floor one is not on), 22023 if the
 * start is out of range, the last day is before it, or there would be more than
 * 26 activities or more than a year, and 23514 if it ends before it starts, a
 * text is too long or the maximum is out of range. Returns the ids, soonest first.
 */
export async function createEventSeries(
	db: Db,
	scope: GroupScope,
	event: NewEventSeries
): Promise<string[]> {
	const rows = await withContext(db, scope, (tx) =>
		tx.execute<{ ids: string[] }>(sql`select app.create_event_series(${event.subgroupId}::uuid,
			${event.title}, ${event.description}, ${event.location},
			${event.startsAt.toISOString()}::timestamptz,
			${event.endsAt?.toISOString() ?? null}::timestamptz,
			${event.everyWeeks}::integer, ${event.until}::date, ${event.capacity}::integer) as ids`)
	);
	return rows[0]!.ids;
}

/**
 * Changes an activity that has not been called off, for its maker only; false
 * without the right to. Throws 22023 when the new start is out of range or the
 * maximum is below the number of people already coming, and 23514 when it ends
 * before it starts, a text is too long or the maximum is out of range.
 */
export async function updateEvent(
	db: Db,
	scope: GroupScope,
	eventId: string,
	event: EditedEvent
): Promise<boolean> {
	return call(
		db,
		scope,
		sql`app.update_event(${eventId}::uuid, ${event.title}, ${event.description},
			${event.startsAt.toISOString()}::timestamptz,
			${event.endsAt?.toISOString() ?? null}::timestamptz, ${event.location},
			${event.capacity}::integer)`
	);
}

/** Marks an activity as cancelled; it stays in the calendar. False without the right to. */
export function cancelEvent(db: Db, scope: GroupScope, eventId: string): Promise<boolean> {
	return call(db, scope, sql`app.cancel_event(${eventId}::uuid)`);
}

/**
 * The maker calls off every coming activity in the series; what is past stays.
 * False without the right to, or for a one-off activity.
 */
export function cancelEventSeries(db: Db, scope: GroupScope, eventId: string): Promise<boolean> {
	return call(db, scope, sql`app.cancel_event_series(${eventId}::uuid)`);
}

/** Deletes an activity with its answers, for good. False without the right to. */
export function deleteEvent(db: Db, scope: GroupScope, eventId: string): Promise<boolean> {
	return call(db, scope, sql`app.delete_event(${eventId}::uuid)`);
}

/** Says whether one comes; null takes the answer back. False if that is not possible (any more). */
export function setAttendance(
	db: Db,
	scope: GroupScope,
	eventId: string,
	status: Attendance | null
): Promise<boolean> {
	return call(
		db,
		scope,
		status === null
			? sql`app.clear_attendance(${eventId}::uuid)`
			: sql`app.set_attendance(${eventId}::uuid, ${status})`
	);
}

/** How far back a subscription feed goes. */
export const FEED_DAYS = 30;

/** An activity in a subscription feed: what an `.ics` file needs. */
export interface FeedEvent {
	id: string;
	title: string;
	description: string;
	location: string;
	startsAt: Date;
	endsAt: Date | null;
	canceled: boolean;
}

/**
 * Makes or replaces the signed-in member's subscription link for the group and
 * answers the token. Only its hash is stored, so this is the only moment the link
 * exists in plain text. Null without an active membership.
 */
export async function createCalendarFeed(db: Db, scope: GroupScope): Promise<string | null> {
	const token = generateToken();
	const done = await call(db, scope, sql`app.create_calendar_feed(${hashToken(token)})`);
	return done ? token : null;
}

/** Withdraws the signed-in member's subscription link. False if there was none. */
export function revokeCalendarFeed(db: Db, scope: GroupScope): Promise<boolean> {
	return call(db, scope, sql`app.revoke_calendar_feed()`);
}

/** Whether the signed-in member has a subscription link in this group. */
export async function hasCalendarFeed(db: Db, scope: GroupScope): Promise<boolean> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({ id: calendarFeeds.id })
			.from(calendarFeeds)
			.where(and(eq(calendarFeeds.groupId, scope.groupId), eq(calendarFeeds.userId, scope.userId)))
			.limit(1);
		return rows.length > 0;
	});
}

/**
 * The group and member behind a subscription token, or null when the token is
 * unknown or the member is no longer active in the group.
 */
export async function feedContext(db: Db, token: string): Promise<GroupScope | null> {
	const rows = await db.execute<{ group_id: string; user_id: string }>(
		sql`select group_id, user_id from app.feed_context(${hashToken(token)})`
	);
	const row = rows[0];
	return row ? { groupId: row.group_id, userId: row.user_id } : null;
}

/**
 * What goes into a member's feed: activities of the group and of the floors that
 * member is on, without cancelled ones and without what ended more than `FEED_DAYS`
 * ago. Row Level Security decides which floors the member sees.
 */
export async function listFeedEvents(
	db: Db,
	scope: GroupScope,
	now = new Date()
): Promise<FeedEvent[]> {
	const cutoff = new Date(now.getTime() - FEED_DAYS * 24 * 60 * 60 * 1000);
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({
				id: events.id,
				title: events.title,
				description: events.description,
				location: events.location,
				startsAt: events.startsAt,
				endsAt: events.endsAt
			})
			.from(events)
			.where(
				and(
					eq(events.groupId, scope.groupId),
					isNull(events.canceledAt),
					sql`coalesce(${events.endsAt}, ${events.startsAt}) >= ${cutoff.toISOString()}::timestamptz`
				)
			)
			.orderBy(asc(events.startsAt), asc(events.id));
		return rows.map((row) => ({ ...row, canceled: false }));
	});
}
