// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import { cancelEvent, deleteEvent, getEvent, setAttendance } from '@closeknit/db';
import { parseId } from '#lib/group-input.js';
import { formatPeriod } from '#lib/i18n/events.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { attendancePerUser } from '#lib/server/rate-limit.js';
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
	remove: async ({ params, locals, url }) => {
		const { scope } = requireGroup(locals);
		if (!(await deleteEvent(getDb(), scope, eventId(params)))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/agenda${langQuery(url)}`);
	}
};
