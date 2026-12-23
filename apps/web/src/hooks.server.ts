// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { getSessionUser } from '@closeknit/db';
import { building } from '$app/env';
import { checkDatabase, getDb } from '#lib/server/db.js';
import { enterGroup } from '#lib/server/group.js';
import { applySecurityHeaders } from '#lib/server/headers.js';
import { startCleaning } from '#lib/server/retention.js';
import { SESSION_COOKIE } from '#lib/server/session.js';
import { pickLang } from '#lib/i18n/login.js';

export const init: ServerInit = async () => {
	if (building) return;
	await checkDatabase();
	startCleaning();
};

/** The user behind a session cookie; a database error counts as signed out. */
async function sessionUser(token: string | undefined): Promise<string | null> {
	if (!token) return null;
	try {
		return await getSessionUser(getDb(), token);
	} catch (error) {
		console.error('[session] lookup failed:', error);
		return null;
	}
}

export const handle: Handle = async ({ event, resolve }) => {
	event.locals.userId = await sessionUser(event.cookies.get(SESSION_COOKIE));

	// Until i18n lands in M1, the demo is Dutch, signing in Dutch or English, and the rest English.
	const path = event.url.pathname;
	event.locals.lang = path.startsWith('/demo')
		? 'nl'
		: pickLang(event.url.searchParams.get('lang'), event.request.headers.get('accept-language'));
	await enterGroup(event);
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.locals.lang)
	});
	applySecurityHeaders(response.headers);
	return response;
};
