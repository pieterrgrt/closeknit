// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail } from '@sveltejs/kit';
import { normalizeEmail, submitNotice, type NoticeReason } from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { LIMITS, cleanLine, cleanText } from '#lib/group-input.js';
import { CONTACT, legalLang } from '#lib/i18n/legal.js';
import { noticeNumber, noticeText } from '#lib/i18n/notices.js';
import { getDb } from '#lib/server/db.js';
import { mailOperator, mailReceipt } from '#lib/server/mail.js';
import { subjectOfAddress } from '#lib/server/notice.js';
import {
	isPrivateAddress,
	noticesOverall,
	noticesPerIp,
	receiptsPerAddress
} from '#lib/server/rate-limit.js';
import { siteRoot } from '#lib/server/site.js';
import type { Actions } from './$types';

/** Notices of illegal content from anyone, with or without an account (DSA art. 16). */
export const actions: Actions = {
	default: async ({ request, locals, url, getClientAddress }) => {
		const form = await request.formData();
		const text = (key: string) => {
			const value = form.get(key);
			return typeof value === 'string' ? value : '';
		};
		// Hidden field: only bots fill it in.
		if (text('website')) return { sent: noticeNumber(crypto.randomUUID()), mail: true };

		const typed = {
			location: text('location'),
			reason: text('reason'),
			explanation: text('explanation'),
			name: text('name'),
			email: text('email')
		};
		const refuse = (error: keyof typeof noticeText.nl.errors) => fail(400, { typed, error });
		const location = cleanLine(typed.location, LIMITS.noticeLocation);
		if (!location) return refuse('location');
		if (!Object.hasOwn(noticeText.nl.reasons, typed.reason)) return refuse('reason');
		const reason = typed.reason as NoticeReason;
		const explanation = cleanText(typed.explanation, LIMITS.noticeExplanation);
		if (!explanation) return refuse('explanation');
		// Art. 16(2)(c): not needed for the offences of Directive 2011/93/EU, but a typed one must be right.
		const optional = reason === 'child_abuse';
		const name = cleanLine(typed.name, LIMITS.contactName);
		if (!name && (!optional || typed.name.trim())) return refuse('name');
		const email = normalizeEmail(typed.email);
		if (!email && (!optional || typed.email.trim())) return refuse('email');
		if (form.get('goodFaith') !== 'yes') return refuse('goodFaith');

		const ip = getClientAddress();
		const ipAllowed = isPrivateAddress(ip) || noticesPerIp.take(ip);
		if (!ipAllowed || !noticesOverall.take('all')) {
			return fail(429, { typed, error: 'tooMany' as const });
		}
		const root = siteRoot(url, ORIGIN);
		const id = await submitNotice(getDb(), {
			location,
			reason,
			explanation,
			name,
			email,
			// For the e-mail with the decision, which the table keeps in Dutch or English only.
			lang: legalLang(locals.lang),
			subject: subjectOfAddress(location, root)
		});
		const number = noticeNumber(id);
		// Not awaited: the notice is in, whatever the mail server does.
		void mailOperator(CONTACT, `${root.origin}/beheer/meldingen`);
		if (email && receiptsPerAddress.take(email)) void mailReceipt(email, locals.lang, number);
		return { sent: number, mail: email !== null };
	}
};
