// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	createCalendarFeed,
	createEvent,
	hasCalendarFeed,
	createEventSeries,
	hasSqlState,
	listEvents,
	markSeen,
	listSubgroups,
	type CalendarEvent
} from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { LIMITS, cleanLine, cleanText, parseCapacity, parseId } from '#lib/group-input.js';
import { dayParts, formatPeriod } from '#lib/i18n/events.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { parseLocalDate, parseLocalInput, toLocalDate } from '#lib/local-time.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { eventsPerUser } from '#lib/server/rate-limit.js';
import { groupUrl, siteRoot } from '#lib/server/site.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope } = requireGroup(locals);
	// Only the floors this person is on: nobody sees the activities of another.
	const floors = (await listSubgroups(getDb(), scope))
		.filter((f) => f.mine)
		.map(({ id, name }) => ({ id, name }));
	const floor = floors.find((f) => f.id === url.searchParams.get('floor'))?.id ?? null;
	const before = parseId(url.searchParams.get('before'));
	// Opening the calendar makes its activities seen; what came after the visit before is new.
	const [{ upcoming, past, next }, since, hasFeed] = await Promise.all([
		listEvents(getDb(), scope, { subgroupId: floor, before }),
		markSeen(getDb(), scope, 'calendar'),
		hasCalendarFeed(getDb(), scope)
	]);
	const dated = (event: CalendarEvent) => ({
		...event,
		when: formatPeriod(event.startsAt, event.endsAt, locals.lang),
		leaf: dayParts(event.startsAt, locals.lang),
		edited: event.editedAt ? formatMoment(event.editedAt, locals.lang) : null
	});
	return {
		floors,
		floor,
		firstPage: before === null,
		since,
		hasFeed,
		upcoming: upcoming.map(dated),
		past: past.map(dated),
		next
	};
};

export const actions: Actions = {
	add: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const data = await request.formData();
		const text = (name: string) => String(data.get(name) ?? '');
		const typed = {
			title: text('title'),
			starts: text('starts'),
			ends: text('ends'),
			location: text('location'),
			description: text('description'),
			capacity: text('capacity'),
			floor: parseId(data.get('floor')) ?? '',
			repeat: text('repeat'),
			until: text('until')
		};
		const title = cleanLine(typed.title, LIMITS.eventTitle);
		if (title === null) return fail(400, { error: 'title' as const, typed });
		const startsAt = parseLocalInput(typed.starts);
		if (!startsAt) return fail(400, { error: 'starts' as const, typed });
		const endsAt = typed.ends ? parseLocalInput(typed.ends) : null;
		if (typed.ends && (!endsAt || endsAt <= startsAt)) {
			return fail(400, { error: 'ends' as const, typed });
		}
		const location = typed.location.trim() ? cleanLine(typed.location, LIMITS.eventLocation) : '';
		if (location === null) return fail(400, { error: 'location' as const, typed });
		const description = cleanText(typed.description, LIMITS.eventDescription);
		if (description === null) return fail(400, { error: 'description' as const, typed });
		const capacity = parseCapacity(typed.capacity);
		if (capacity === undefined) return fail(400, { error: 'capacity' as const, typed });
		if (typed.repeat !== '' && typed.repeat !== '1' && typed.repeat !== '2') {
			return fail(400, { error: 'repeat' as const, typed });
		}
		let until: string | null = null;
		if (typed.repeat) {
			until = parseLocalDate(typed.until);
			if (!until || until < toLocalDate(startsAt)) {
				return fail(400, { error: 'until' as const, typed });
			}
			const now = new Date();
			const horizon = new Date(now);
			horizon.setUTCFullYear(horizon.getUTCFullYear() + 1);
			if (startsAt < now || startsAt > horizon) {
				return fail(400, { error: 'starts' as const, typed });
			}
		}
		// A whole series counts as one activity here.
		if (!eventsPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		let id: string;
		try {
			if (typed.repeat && until) {
				const ids = await createEventSeries(getDb(), scope, {
					title,
					description,
					location,
					startsAt,
					endsAt,
					subgroupId: typed.floor || null,
					capacity,
					everyWeeks: typed.repeat === '1' ? 1 : 2,
					until
				});
				id = ids[0]!;
			} else {
				id = await createEvent(getDb(), scope, {
					title,
					description,
					location,
					startsAt,
					endsAt,
					subgroupId: typed.floor || null,
					capacity
				});
			}
		} catch (cause) {
			if (hasSqlState(cause, '22023')) {
				const error = typed.repeat ? ('until' as const) : ('starts' as const);
				return fail(400, { error, typed });
			}
			// Moved to another floor in the meantime.
			if (hasSqlState(cause, '42501')) return fail(403, { error: 'notAllowed' as const, typed });
			throw cause;
		}
		redirect(303, `/agenda/${id}${langQuery(url)}`);
	},
	subscribe: async ({ locals, url }) => {
		const { scope, group } = requireGroup(locals);
		const token = await createCalendarFeed(getDb(), scope);
		if (!token) return fail(400, { feedError: 'notAllowed' as const });
		// Shown in this one response: only the hash is stored, so it cannot be shown again.
		const link = groupUrl(siteRoot(url, ORIGIN), group.slug, `/agenda/abonnement/${token}.ics`);
		return { feed: { link } };
	}
};
