// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error } from '@sveltejs/kit';
import { feedContext, hashToken, listFeedEvents } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { icsForFeed } from '#lib/server/ics.js';
import { feedPerToken } from '#lib/server/rate-limit.js';
import type { RequestHandler } from './$types';

/** The group calendar as a subscription, opened by a calendar app without signing in. */
export const GET: RequestHandler = async ({ params, url }) => {
	// Counted per token (by its hash), also when the token is unknown.
	if (!feedPerToken.take(hashToken(params.token))) error(429);
	const scope = await feedContext(getDb(), params.token);
	if (!scope) error(404);
	const events = await listFeedEvents(getDb(), scope);
	const ics = icsForFeed(events, url.hostname);
	return new Response(ics, {
		headers: {
			'content-type': 'text/calendar; charset=utf-8',
			'content-disposition': 'inline; filename="agenda.ics"',
			'cache-control': 'private, no-store'
		}
	});
};
