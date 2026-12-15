// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail } from '@sveltejs/kit';
import { createLoginToken, normalizeEmail, schema, withContext } from '@closeknit/db';
import { eq } from 'drizzle-orm';
import { ORIGIN } from '$app/env/private';
import { getDb } from '#lib/server/db.js';
import { MailNotConfiguredError, sendLoginLink } from '#lib/server/mail.js';
import { linksPerEmail, linksPerIp } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	let email: string | null = null;
	if (locals.userId) {
		const userId = locals.userId;
		const rows = await withContext(getDb(), { userId }, (tx) =>
			tx.select({ email: schema.users.email }).from(schema.users).where(eq(schema.users.id, userId))
		);
		email = rows[0]?.email ?? null;
	}
	return { lang: locals.lang, email };
};

export const actions: Actions = {
	default: async ({ request, url, locals, getClientAddress }) => {
		const form = await request.formData();
		const input = String(form.get('email') ?? '');
		const email = normalizeEmail(input);
		if (!email) return fail(400, { email: input, error: 'invalidEmail' as const });

		// Both counters move on every attempt, so one IP cannot try many addresses.
		const ipAllowed = linksPerIp.take(getClientAddress());
		const emailAllowed = linksPerEmail.take(email);
		if (!ipAllowed || !emailAllowed) return fail(429, { email, error: 'tooMany' as const });

		const { token } = await createLoginToken(getDb(), email);
		const link = new URL('/inloggen/link', ORIGIN ?? url.origin);
		link.searchParams.set('token', token);
		if (locals.lang === 'nl') link.searchParams.set('lang', 'nl');
		try {
			await sendLoginLink(email, link.toString(), locals.lang);
		} catch (error) {
			console.error('[mail] sending a sign-in link failed:', error);
			if (error instanceof MailNotConfiguredError) {
				return fail(503, { email, error: 'mailDown' as const });
			}
			return fail(502, { email, error: 'mailDown' as const });
		}
		return { sent: email };
	}
};
