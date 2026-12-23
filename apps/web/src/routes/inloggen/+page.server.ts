// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	createLoginToken,
	deleteAccount,
	deleteOtherSessions,
	listMyGroups,
	listPasskeys,
	normalizeEmail,
	schema,
	setDisplayName,
	withContext,
	type PasskeySummary
} from '@closeknit/db';
import { eq } from 'drizzle-orm';
import { ORIGIN } from '$app/env/private';
import { LIMITS, cleanLine } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireUser } from '#lib/server/group.js';
import { MailNotConfiguredError, sendLoginLink } from '#lib/server/mail.js';
import { safeNext } from '#lib/server/next.js';
import { clearSessionCookie, SESSION_COOKIE } from '#lib/server/session.js';
import { groupUrl, siteRoot } from '#lib/server/site.js';
import {
	deletesPerUser,
	isPrivateAddress,
	linksOverall,
	linksPerEmail,
	linksPerIp
} from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	// Also the way back after signing in with a passkey, which reloads this page.
	const next = safeNext(url.searchParams.get('next'));
	if (locals.userId && next) redirect(303, `${next}${langQuery(url)}`);
	let email: string | null = null;
	let displayName: string | null = null;
	let passkeys: PasskeySummary[] = [];
	// The account cannot go while one of these is left; see `deleteAccount`.
	let owned: { name: string; url: string }[] = [];
	if (locals.userId) {
		const userId = locals.userId;
		const rows = await withContext(getDb(), { userId }, (tx) =>
			tx
				.select({ email: schema.users.email, displayName: schema.users.displayName })
				.from(schema.users)
				.where(eq(schema.users.id, userId))
		);
		email = rows[0]?.email ?? null;
		displayName = rows[0]?.displayName ?? null;
		passkeys = await listPasskeys(getDb(), userId);
		const root = siteRoot(url, ORIGIN);
		owned = (await listMyGroups(getDb(), userId))
			.filter((group) => group.role === 'owner')
			.map(({ name, slug }) => ({ name, url: groupUrl(root, slug, `/leden${langQuery(url)}`) }));
	}
	return { lang: locals.lang, email, displayName, passkeys, owned, next };
};

export const actions: Actions = {
	requestLink: async ({ request, url, locals, getClientAddress }) => {
		const form = await request.formData();
		const input = String(form.get('email') ?? '');
		const email = normalizeEmail(input);
		if (!email) return fail(400, { email: input, error: 'invalidEmail' as const });

		// All counters move on every attempt, so one IP cannot try many addresses.
		// Known trade-off: three requests for someone else's address block that
		// address for a quarter of an hour.
		const ip = getClientAddress();
		const ipAllowed = isPrivateAddress(ip) || linksPerIp.take(ip);
		const emailAllowed = linksPerEmail.take(email);
		const overallAllowed = linksOverall.take('all');
		if (!ipAllowed || !emailAllowed || !overallAllowed) {
			return fail(429, { email, error: 'tooMany' as const });
		}

		const { token } = await createLoginToken(getDb(), email);
		const link = new URL('/inloggen/link', ORIGIN ?? url.origin);
		link.searchParams.set('token', token);
		const next = safeNext(url.searchParams.get('next'));
		if (next) link.searchParams.set('next', next);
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
	},
	changeName: async ({ request, locals, url }) => {
		const userId = requireUser(locals, url);
		const input = (await request.formData()).get('displayName');
		const displayName = cleanLine(input, LIMITS.displayName);
		if (!displayName) {
			return fail(400, {
				displayName: typeof input === 'string' ? input : '',
				nameError: 'invalidDisplayName' as const
			});
		}
		await setDisplayName(getDb(), userId, displayName);
		return { nameSaved: true as const };
	},
	signOutElsewhere: async ({ cookies, locals, url }) => {
		const userId = requireUser(locals, url);
		const token = cookies.get(SESSION_COOKIE);
		if (!token) redirect(303, `/inloggen${langQuery(url)}`);
		await deleteOtherSessions(getDb(), userId, token);
		return { signedOutElsewhere: true as const };
	},
	deleteAccount: async ({ request, cookies, locals, url }) => {
		const userId = requireUser(locals, url);
		if ((await request.formData()).get('understood') !== 'yes') {
			return fail(400, { deleteError: 'deleteNotConfirmed' as const });
		}
		if (!deletesPerUser.take(userId)) {
			return fail(429, { deleteError: 'deleteTooMany' as const });
		}
		if (!(await deleteAccount(getDb(), userId))) {
			return fail(409, { deleteError: 'deleteOwner' as const });
		}
		clearSessionCookie(cookies, url);
		locals.userId = null;
		return { deleted: true as const };
	}
};
