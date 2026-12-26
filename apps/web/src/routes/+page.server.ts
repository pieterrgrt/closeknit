// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	addFloor,
	deleteSubgroup,
	getMyUrgentMail,
	hasSqlState,
	listEvents,
	listMembers,
	listPolls,
	listPosts,
	listSubgroups,
	setMyFloor,
	setMyUrgentMail
} from '@closeknit/db';
import { LIMITS, cleanLine, parseId } from '#lib/group-input.js';
import { formatPeriod } from '#lib/i18n/events.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { groupFrame, langQuery, requireGroup } from '#lib/server/group.js';
import { settingsPerUser } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

// `/` is the home page of the site, and on a subdomain that of the group. Whoever
// is signed in goes on to their groups, so the installed app opens there.
export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.group) {
		if (locals.userId) redirect(303, `/groepen${langQuery(url)}`);
		return { home: true as const, lang: locals.lang, query: langQuery(url) };
	}
	const { scope } = requireGroup(locals);
	const db = getDb();
	const [members, floors, calendar, board, polls, urgentMail] = await Promise.all([
		listMembers(db, scope),
		listSubgroups(db, scope),
		listEvents(db, scope),
		listPosts(db, scope),
		listPolls(db, scope),
		getMyUrgentMail(db, scope)
	]);
	const active = members.filter((m) => m.status === 'active').length;
	// A message for a floor is only on the start page for the people on that floor.
	const myFloors = new Set(floors.filter((f) => f.mine).map((f) => f.name));
	const events = calendar.upcoming
		.filter((e) => !e.canceled)
		.slice(0, 3)
		.map((e) => ({
			id: e.id,
			title: e.title,
			startsAt: e.startsAt.toISOString(),
			when: formatPeriod(e.startsAt, e.endsAt, locals.lang),
			location: e.location || null,
			floor: e.subgroup
		}));
	const posts = [...board.pinned, ...board.posts]
		.filter((p) => p.subgroup === null || myFloors.has(p.subgroup))
		.slice(0, 3)
		.map((p) => ({
			id: p.id,
			title: p.title,
			createdAt: p.createdAt.toISOString(),
			when: formatMoment(p.createdAt, locals.lang),
			floor: p.subgroup
		}));
	const openPolls = polls.open.slice(0, 3).map((p) => ({
		id: p.id,
		question: p.question,
		createdAt: p.createdAt.toISOString(),
		when: formatMoment(p.createdAt, locals.lang),
		floor: p.subgroup
	}));
	return {
		home: false as const,
		...(await groupFrame(locals, url)),
		floors,
		urgentMail,
		memberCount: active,
		pendingCount: members.length - active,
		events,
		posts,
		polls: openPolls
	};
};

// Roles are checked in the database: the policies on `subgroups`.
export const actions: Actions = {
	floor: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const value = (await request.formData()).get('floor');
		const floors = await listSubgroups(getDb(), scope);
		const id = parseId(value);
		if (id && !floors.some((f) => f.id === id)) return fail(400, { error: 'notAllowed' as const });
		await setMyFloor(getDb(), scope, id);
		redirect(303, `/${langQuery(url)}`);
	},
	urgentMail: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		if (!settingsPerUser.take(scope.userId)) {
			return fail(429, { error: 'tooManyAttempts' as const });
		}
		const on = (await request.formData()).get('urgentMail') === 'on';
		if (!(await setMyUrgentMail(getDb(), scope, on))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/${langQuery(url)}`);
	},
	addFloor: async ({ request, locals, url }) => {
		const { scope, isAdmin } = requireGroup(locals);
		if (!isAdmin) return fail(403, { error: 'notAllowed' as const });
		const name = cleanLine((await request.formData()).get('name'), LIMITS.floor);
		if (!name) return fail(400, { error: 'floor' as const });
		if ((await listSubgroups(getDb(), scope)).length >= LIMITS.floors) {
			return fail(400, { error: 'floors' as const });
		}
		try {
			await addFloor(getDb(), scope, name);
		} catch (cause) {
			if (hasSqlState(cause, '23505')) return fail(409, { error: 'floorExists' as const });
			throw cause;
		}
		redirect(303, `/${langQuery(url)}`);
	},
	removeFloor: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = parseId((await request.formData()).get('id'));
		if (!id || !(await deleteSubgroup(getDb(), scope, id))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/${langQuery(url)}`);
	}
};
