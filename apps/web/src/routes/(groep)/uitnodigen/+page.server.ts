// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import { createInvite, listInvites, revokeInvite } from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { parseId } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { qrPath } from '#lib/server/qr.js';
import { siteRoot } from '#lib/server/site.js';
import type { Actions, PageServerLoad } from './$types';

const DAYS = [7, 30, 90];

function requireAdmin(locals: App.Locals, url: URL) {
	const access = requireGroup(locals, url);
	if (!access.isAdmin) error(403);
	return access;
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope, group } = requireAdmin(locals, url);
	return {
		days: DAYS,
		requireApproval: group.requireApproval,
		invites: await listInvites(getDb(), scope)
	};
};

export const actions: Actions = {
	create: async ({ request, locals, url }) => {
		const { scope } = requireAdmin(locals, url);
		const form = await request.formData();
		const days = Number(form.get('days'));
		const max = String(form.get('maxUses') ?? '').trim();
		const maxUses = max === '' ? null : Number(max);
		if (
			!DAYS.includes(days) ||
			(maxUses !== null && !(Number.isInteger(maxUses) && maxUses >= 1 && maxUses <= 1000))
		) {
			return fail(400, { error: 'invite' as const });
		}
		const { token, expiresAt } = await createInvite(getDb(), scope, { days, maxUses });
		// Shown in this one response: only the hash is stored, so it cannot be shown again.
		const link = `${siteRoot(url, ORIGIN).origin}/uitnodiging/${token}`;
		return { invite: { link, expiresAt, qr: qrPath(link) } };
	},
	revoke: async ({ request, locals, url }) => {
		const { scope } = requireAdmin(locals, url);
		const id = parseId((await request.formData()).get('id'));
		if (!id || !(await revokeInvite(getDb(), scope, id))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/uitnodigen${langQuery(url)}`);
	}
};
