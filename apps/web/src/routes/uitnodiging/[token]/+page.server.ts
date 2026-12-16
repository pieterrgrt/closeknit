// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail } from '@sveltejs/kit';
import { getDisplayName, inviteForToken, redeemInvite } from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { LIMITS, cleanLine, parseId } from '#lib/group-input.js';
import type { GroupError } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireUser } from '#lib/server/group.js';
import { safeNext } from '#lib/server/next.js';
import { groupUrl, siteRoot } from '#lib/server/site.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params, locals, url }) => {
	// safeNext also says whether the token has the right shape.
	const here = safeNext(url.pathname);
	const invite = here ? await inviteForToken(getDb(), params.token) : null;
	const query = langQuery(url);
	return {
		lang: locals.lang,
		query,
		invite: invite && {
			name: invite.name,
			requireApproval: invite.requireApproval,
			subgroups: invite.subgroups
		},
		signIn:
			locals.userId || !here
				? null
				: (`/inloggen?next=${encodeURIComponent(here)}${query.replace('?', '&')}` as const),
		displayName: locals.userId ? await getDisplayName(getDb(), locals.userId) : null
	};
};

export const actions: Actions = {
	default: async ({ params, request, locals, url }) => {
		const userId = requireUser(locals, url);
		const form = await request.formData();
		const values = {
			displayName: String(form.get('displayName') ?? ''),
			unit: String(form.get('unit') ?? ''),
			floor: String(form.get('floor') ?? '')
		};
		const refuse = (field: keyof typeof values, error: GroupError) =>
			fail(400, { values, field, error });

		const displayName = cleanLine(values.displayName, LIMITS.displayName);
		if (!displayName) return refuse('displayName', 'displayName');
		const unit = cleanLine(values.unit, LIMITS.unit);
		if (!unit && values.unit.trim()) return refuse('unit', 'unit');

		// Looked up first: using the last place makes the link stop working.
		const invite = await inviteForToken(getDb(), params.token);
		const status =
			invite &&
			(await redeemInvite(getDb(), userId, params.token, {
				displayName,
				unit,
				subgroupId: parseId(values.floor)
			}));
		// Used up or withdrawn in the meantime: the page itself says so.
		if (!status) return fail(410, { gone: true as const });
		return {
			joined: {
				name: invite.name,
				waiting: status === 'pending',
				url: groupUrl(siteRoot(url, ORIGIN), invite.slug, `/${langQuery(url)}`)
			}
		};
	}
};
