// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { ORIGIN } from '$app/env/private';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { siteRoot } from '#lib/server/site.js';
import type { LayoutServerLoad } from './$types';

export const load: LayoutServerLoad = ({ locals, url }) => {
	const { group, isAdmin } = requireGroup(locals, url);
	const query = langQuery(url);
	return {
		lang: locals.lang,
		query,
		/** For `action`: keeps `?lang=` in front of the name of the action. */
		actionQuery: query ? (`${query}&` as const) : ('?' as const),
		groupName: group.name,
		isAdmin,
		groupsUrl: `${siteRoot(url, ORIGIN).origin}/groepen${query}`
	};
};
