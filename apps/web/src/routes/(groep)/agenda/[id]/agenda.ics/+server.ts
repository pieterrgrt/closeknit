// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error } from '@sveltejs/kit';
import { getEvent } from '@closeknit/db';
import { parseId } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';
import { requireGroup } from '#lib/server/group.js';
import { icsForActivity } from '#lib/server/ics.js';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ params, locals, url }) => {
	const { scope } = requireGroup(locals);
	const id = parseId(params.id) ?? error(404);
	const found = await getEvent(getDb(), scope, id);
	if (!found) error(404);
	const ics = icsForActivity(found.event, url.hostname);
	return new Response(ics, {
		headers: {
			'content-type': 'text/calendar; charset=utf-8',
			'content-disposition': `attachment; filename="agenda-${id}.ics"`,
			'cache-control': 'no-store'
		}
	});
};
