// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { listMyGroups } from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireUser } from '#lib/server/group.js';
import { groupUrl, siteRoot } from '#lib/server/site.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = requireUser(locals, url);
	const root = siteRoot(url, ORIGIN);
	const query = langQuery(url);
	const groups = await listMyGroups(getDb(), userId);
	return {
		lang: locals.lang,
		query,
		groups: groups.map(({ slug, name, status }) => ({
			slug,
			name,
			waiting: status === 'pending',
			url: groupUrl(root, slug, `/${query}`)
		}))
	};
};
