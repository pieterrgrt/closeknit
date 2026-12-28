// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	cancelEvent,
	cancelEventSeries,
	deleteEvent,
	getEvent,
	hasSqlState,
	setAttendance,
	updateEvent
} from '@closeknit/db';
import { LIMITS, cleanLine, cleanText, parseCapacity, parseId } from '#lib/group-input.js';
import { formatPeriod } from '#lib/i18n/events.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { parseLocalInput } from '#lib/local-time.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { attendancePerUser, eventsPerUser } from '#lib/server/rate-limit.js';
import { takeRemoval } from '#lib/server/remove.js';
import type { Actions, PageServerLoad } from './$types';

function eventId(params: { id: string }): string {
	return parseId(params.id) ?? error(404);
}

export const load: PageServerLoad = async ({ params, locals }) => {
	const { scope, isAdmin } = requireGroup(locals);
	const found = await getEvent(getDb(), scope, eventId(params));
	if (!found) error(404);
	const { event, attendees } = found;
	return {
		event: {
			...event,
			when: formatPeriod(event.startsAt, event.endsAt, locals.lang),
			posted: formatMoment(event.createdAt, locals.lang),
			edited: event.editedAt ? formatMoment(event.editedAt, locals.lang) : null,
			manageable: event.mine || isAdmin
		},
		going: attendees.filter((a) => a.status === 'going'),
		maybe: attendees.filter((a) => a.status === 'maybe')
	};
};

// Who may do what is checked in the database: the functions in migration 0012.
export const actions: Actions = {
	answer: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = eventId(params);
		const status = (await request.formData()).get('status');
		if (status !== 'going' && status !== 'maybe' && status !== 'none') {
			return fail(400, { error: 'notAllowed' as const });
		}
		if (!attendancePerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const });
		const answer = status === 'none' ? null : status;
		// Taking back an answer that is already gone is fine.
		if (!(await setAttendance(getDb(), scope, id, answer)) && answer) {
			if (answer === 'going') {
				const found = await getEvent(getDb(), scope, id);
				if (
					found &&
					!found.event.canceled &&
					!found.event.past &&
					found.event.capacity !== null &&
					found.event.going >= found.event.capacity
				) {
					return fail(400, { error: 'full' as const });
				}
			}
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/agenda/${id}${langQuery(url)}`);
	},
	cancel: async ({ params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = eventId(params);
		if (!(await cancelEvent(getDb(), scope, id))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/agenda/${id}${langQuery(url)}`);
	},
	cancelSeries: async ({ params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = eventId(params);
		if (!(await cancelEventSeries(getDb(), scope, id))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/agenda/${id}${langQuery(url)}`);
	},
	edit: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = eventId(params);
		const data = await request.formData();
		const text = (name: string) => String(data.get(name) ?? '');
		const typed = {
			title: text('title'),
			starts: text('starts'),
			ends: text('ends'),
			location: text('location'),
			description: text('description'),
			capacity: text('capacity')
		};
		const title = cleanLine(typed.title, LIMITS.eventTitle);
		if (title === null) return fail(400, { editError: 'title' as const, editTyped: typed });
		const startsAt = parseLocalInput(typed.starts);
		if (!startsAt) return fail(400, { editError: 'starts' as const, editTyped: typed });
		const endsAt = typed.ends ? parseLocalInput(typed.ends) : null;
		if (typed.ends && (!endsAt || endsAt <= startsAt)) {
			return fail(400, { editError: 'ends' as const, editTyped: typed });
		}
		const location = typed.location.trim() ? cleanLine(typed.location, LIMITS.eventLocation) : '';
		if (location === null) return fail(400, { editError: 'location' as const, editTyped: typed });
		const description = cleanText(typed.description, LIMITS.eventDescription);
		if (description === null) {
			return fail(400, { editError: 'description' as const, editTyped: typed });
		}
		const capacity = parseCapacity(typed.capacity);
		if (capacity === undefined) {
			return fail(400, { editError: 'capacity' as const, editTyped: typed });
		}
		if (!eventsPerUser.take(scope.userId)) {
			return fail(429, { editError: 'tooFast' as const, editTyped: typed });
		}
		try {
			if (
				!(await updateEvent(getDb(), scope, id, {
					title,
					description,
					location,
					startsAt,
					endsAt,
					capacity
				}))
			) {
				return fail(400, { editError: 'notAllowed' as const, editTyped: typed });
			}
		} catch (cause) {
			if (hasSqlState(cause, '22023')) {
				const found = await getEvent(getDb(), scope, id);
				const below = capacity !== null && !!found && found.event.going > capacity;
				return fail(400, {
					editError: below ? ('capacityBelowAnswers' as const) : ('starts' as const),
					editTyped: typed
				});
			}
			if (hasSqlState(cause, '23514')) {
				return fail(400, { editError: 'ends' as const, editTyped: typed });
			}
			throw cause;
		}
		redirect(303, `/agenda/${id}${langQuery(url)}`);
	},
	remove: async ({ request, params, locals, url }) => {
		const group = requireGroup(locals);
		const id = eventId(params);
		const refused = await takeRemoval(group, await request.formData(), 'event', id, (own) =>
			deleteEvent(getDb(), group.scope, own)
		);
		if (refused) return refused;
		redirect(303, `/agenda${langQuery(url)}`);
	}
};
