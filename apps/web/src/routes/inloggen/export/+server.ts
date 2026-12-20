// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error } from '@sveltejs/kit';
import { exportAccount } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { requireUser } from '#lib/server/group.js';
import { RateLimiter } from '#lib/server/rate-limit.js';
import type { RequestHandler } from './$types';

const exportsPerUser = new RateLimiter(10, 15 * 60 * 1000);

export const GET: RequestHandler = async ({ locals, url }) => {
	const userId = requireUser(locals, url);
	if (!exportsPerUser.take(userId)) error(429);
	const exported = await exportAccount(getDb(), userId);
	return new Response(JSON.stringify(exported, null, 2), {
		headers: {
			'content-type': 'application/json',
			'content-disposition': 'attachment; filename="closeknit-account.json"',
			'cache-control': 'no-store'
		}
	});
};
