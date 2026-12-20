// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error } from '@sveltejs/kit';
import { exportGroup } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { requireGroup } from '#lib/server/group.js';
import { RateLimiter } from '#lib/server/rate-limit.js';
import type { RequestHandler } from './$types';

const exportsPerUser = new RateLimiter(10, 15 * 60 * 1000);

export const GET: RequestHandler = async ({ locals, url }) => {
	const { group, scope, isAdmin } = requireGroup(locals, url);
	if (!isAdmin) error(404);
	if (!exportsPerUser.take(scope.userId)) error(429);
	const exported = await exportGroup(getDb(), scope);
	// The role may have changed between the request hook and this query.
	if (!exported) error(404);
	return new Response(JSON.stringify(exported, null, 2), {
		headers: {
			'content-type': 'application/json',
			'content-disposition': `attachment; filename="closeknit-${group.slug}.json"`,
			'cache-control': 'no-store'
		}
	});
};
