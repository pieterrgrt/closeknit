// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { redirect } from '@sveltejs/kit';
import { deleteSession } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { clearSessionCookie, SESSION_COOKIE } from '#lib/server/session.js';
import type { Actions, PageServerLoad } from './$types';

// Signing out is a POST only, so a link elsewhere cannot sign anyone out.
export const load: PageServerLoad = () => {
	redirect(303, '/inloggen');
};

export const actions: Actions = {
	default: async ({ cookies, url }) => {
		const token = cookies.get(SESSION_COOKIE);
		if (token) await deleteSession(getDb(), token);
		clearSessionCookie(cookies, url);
		redirect(303, '/inloggen');
	}
};
