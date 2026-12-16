// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import { consumeLoginToken, createSession } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { langQuery } from '#lib/server/group.js';
import { safeNext } from '#lib/server/next.js';
import { setSessionCookie } from '#lib/server/session.js';
import type { Actions, PageServerLoad } from './$types';

// Opening the link only shows a button: mail scanners that follow links
// would otherwise use up the single-use token before the person does.
export const load: PageServerLoad = ({ url, locals }) => ({
	lang: locals.lang,
	token: url.searchParams.get('token') ?? ''
});

export const actions: Actions = {
	default: async ({ request, cookies, locals, url }) => {
		const token = String((await request.formData()).get('token') ?? '');
		const userId = token ? await consumeLoginToken(getDb(), token) : null;
		if (!userId) return fail(400, { badLink: true });

		const session = await createSession(getDb(), userId);
		setSessionCookie(cookies, url, session.token, session.expiresAt);
		const next = safeNext(url.searchParams.get('next'));
		if (next) redirect(303, `${next}${langQuery(url)}`);
		redirect(303, locals.lang === 'nl' ? '/inloggen?lang=nl' : '/inloggen');
	}
};
