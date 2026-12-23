// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail } from '@sveltejs/kit';
import { normalizeEmail } from '@closeknit/db';
import { LIMITS } from '#lib/group-input.js';
import { CONTACT } from '#lib/i18n/legal.js';
import { sendContactMessage } from '#lib/server/mail.js';
import { contactOverall, contactPerIp, isPrivateAddress } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = ({ locals }) => ({ lang: locals.lang });

/**
 * The second quick way to reach us next to e-mail (§ 5 DDG; CJEU C-298/07). The message only goes to
 * our own address and is not stored; the visitor gets no copy, so nobody can use this to bother others.
 */
export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const form = await request.formData();
		const text = (key: string) => {
			const value = form.get(key);
			return typeof value === 'string' ? value : '';
		};
		if (text('website')) return { sent: true as const }; // hidden field: only bots fill it in

		const typed = { name: text('name'), email: text('email'), message: text('message') };
		const name = typed.name.replace(/\s+/g, ' ').trim().slice(0, LIMITS.contactName);
		// The browser counts a line break as one character but sends two.
		const message = typed.message.replace(/\r\n/g, '\n').trim();
		const email = normalizeEmail(typed.email);
		if (!email) return fail(400, { typed, error: 'invalidEmail' as const });
		if (!message || message.length > LIMITS.contactMessage) {
			return fail(400, { typed, error: 'invalidMessage' as const });
		}

		const ip = getClientAddress();
		const ipAllowed = isPrivateAddress(ip) || contactPerIp.take(ip);
		if (!ipAllowed || !contactOverall.take('all')) {
			return fail(429, { typed, error: 'notSent' as const });
		}
		try {
			await sendContactMessage(CONTACT, { name, email, message });
		} catch (error) {
			console.error('[mail] sending a contact message failed:', error);
			return fail(503, { typed, error: 'notSent' as const });
		}
		return { sent: true as const };
	}
};
