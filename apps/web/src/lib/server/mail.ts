// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { createTransport, type Transporter } from 'nodemailer';
import { dev } from '$app/env';
import { MAIL_FROM, MAIL_LOG_LINKS, SMTP_URL } from '$app/env/private';
import { loginText, type Lang } from '#lib/i18n/login.js';

export class MailNotConfiguredError extends Error {
	constructor() {
		super('SMTP_URL and MAIL_FROM are not set, so mail cannot be sent');
	}
}

let transport: Transporter | undefined;

/** Sends a sign-in link. Without SMTP it logs the link in development, and refuses otherwise. */
export async function sendLoginLink(to: string, link: string, lang: Lang): Promise<void> {
	const t = loginText[lang];
	if (SMTP_URL && MAIL_FROM) {
		transport ??= createTransport(SMTP_URL);
		await transport.sendMail({
			from: MAIL_FROM,
			to,
			subject: t.mailSubject,
			text: t.mailBody(link)
		});
		return;
	}
	if (dev || MAIL_LOG_LINKS) {
		console.info(`[mail] sign-in link for ${to}: ${link}`);
		return;
	}
	throw new MailNotConfiguredError();
}

export interface ContactMessage {
	name: string;
	email: string;
	message: string;
}

/** Sends a message from the contact form to our own address, as plain text; replying answers the visitor. */
export async function sendContactMessage(to: string, from: ContactMessage): Promise<void> {
	const text = `From: ${from.name || '(no name)'} <${from.email}>\n\n${from.message}\n`;
	if (SMTP_URL && MAIL_FROM) {
		transport ??= createTransport(SMTP_URL);
		await transport.sendMail({
			from: MAIL_FROM,
			to,
			replyTo: from.email,
			subject: 'Contact form Closeknit',
			text
		});
		return;
	}
	if (dev || MAIL_LOG_LINKS) {
		console.info(`[mail] contact message for ${to}:\n${text}`);
		return;
	}
	throw new MailNotConfiguredError();
}
