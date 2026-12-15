// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Handle, ServerInit } from '@sveltejs/kit/hooks';
import { getSessionUser } from '@closeknit/db';
import { building } from '$app/env';
import { checkDatabase, getDb } from '#lib/server/db.js';
import { applySecurityHeaders } from '#lib/server/headers.js';
import { SESSION_COOKIE } from '#lib/server/session.js';
import { pickLang } from '#lib/i18n/login.js';

export const init: ServerInit = async () => {
	if (!building) await checkDatabase();
};

export const handle: Handle = async ({ event, resolve }) => {
	const token = event.cookies.get(SESSION_COOKIE);
	event.locals.userId = token ? await getSessionUser(getDb(), token) : null;

	// Until i18n lands in M1, the demo is Dutch, signing in Dutch or English, and the rest English.
	const path = event.url.pathname;
	event.locals.lang = path.startsWith('/demo')
		? 'nl'
		: pickLang(event.url.searchParams.get('lang'), event.request.headers.get('accept-language'));
	const response = await resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.locals.lang)
	});
	applySecurityHeaders(response.headers);
	return response;
};
