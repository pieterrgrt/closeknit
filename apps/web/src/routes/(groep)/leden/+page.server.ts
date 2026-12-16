// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect, type RequestEvent } from '@sveltejs/kit';
import { approveMember, listMembers, removeMember, type GroupScope } from '@closeknit/db';
import { parseId } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope, group } = requireGroup(locals, url);
	const members = (await listMembers(getDb(), scope)).map((m) => ({
		id: m.userId,
		name: m.displayName,
		role: m.role,
		unit: m.unit,
		floors: m.subgroups,
		pending: m.status === 'pending',
		me: m.userId === scope.userId,
		// What the policies on `memberships` allow, so no button leads nowhere.
		removable:
			m.userId !== scope.userId &&
			(group.role === 'owner' || (group.role === 'admin' && m.role === 'member'))
	}));
	return {
		members: members.filter((m) => !m.pending),
		pending: members.filter((m) => m.pending),
		canLeave: group.role !== 'owner'
	};
};

/** Runs a change on the member named in the form; the database checks the right to it. */
async function change(
	{ request, locals, url }: RequestEvent,
	run: (scope: GroupScope, memberId: string) => Promise<boolean>
) {
	const { scope } = requireGroup(locals, url);
	const id = parseId((await request.formData()).get('id'));
	if (!id || !(await run(scope, id))) return fail(400, { error: 'notAllowed' as const });
	redirect(303, `/leden${langQuery(url)}`);
}

export const actions: Actions = {
	approve: (event) => change(event, (scope, id) => approveMember(getDb(), scope, id)),
	remove: (event) =>
		// Leaving has its own button and its own warning.
		change(event, async (scope, id) => id !== scope.userId && removeMember(getDb(), scope, id)),
	leave: async ({ locals, url }) => {
		const { scope } = requireGroup(locals, url);
		if (!(await removeMember(getDb(), scope, scope.userId))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		// No redirect: from here it would lead to another host, which the form-action policy stops.
		return { left: true as const };
	}
};
