// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { redirect } from '@sveltejs/kit';
import { deletePasskey } from '@closeknit/db';
import { keepLang } from '#lib/i18n/login.js';
import { getDb } from '#lib/server/db.js';
import type { Actions, PageServerLoad } from './$types';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export const load: PageServerLoad = () => {
	redirect(303, '/inloggen');
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const id = String((await request.formData()).get('id') ?? '');
		if (locals.userId && UUID.test(id)) await deletePasskey(getDb(), locals.userId, id);
		redirect(303, `/inloggen${keepLang(locals.lang)}`);
	}
};
