// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	addFloor,
	deleteSubgroup,
	hasSqlState,
	listMembers,
	listSubgroups,
	setMyFloor
} from '@closeknit/db';
import { LIMITS, cleanLine, parseId } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';
import { groupFrame, langQuery, requireGroup } from '#lib/server/group.js';
import type { Actions, PageServerLoad } from './$types';

// `/` is the home page of the site, and on a subdomain that of the group. Whoever
// is signed in goes on to their groups, so the installed app opens there.
export const load: PageServerLoad = async ({ locals, url }) => {
	if (!locals.group) {
		if (locals.userId) redirect(303, `/groepen${langQuery(url)}`);
		return { home: true as const, lang: locals.lang, query: langQuery(url) };
	}
	const { scope } = requireGroup(locals);
	const [members, floors] = await Promise.all([
		listMembers(getDb(), scope),
		listSubgroups(getDb(), scope)
	]);
	const active = members.filter((m) => m.status === 'active').length;
	return {
		home: false as const,
		...groupFrame(locals, url),
		floors,
		memberCount: active,
		pendingCount: members.length - active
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
