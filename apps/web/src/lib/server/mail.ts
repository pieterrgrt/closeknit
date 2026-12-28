// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { createTransport, type Transporter } from 'nodemailer';
import { dev } from '$app/env';
import { MAIL_FROM, MAIL_LOG_LINKS, SMTP_URL } from '$app/env/private';
import { urgentMail } from '#lib/i18n/board.js';
import type { LegalLang } from '#lib/i18n/legal.js';
import { loginText, type Lang } from '#lib/i18n/login.js';
import { decisionMail, operatorMail, receiptMail } from '#lib/i18n/notices.js';
import { reportMail } from '#lib/i18n/reports.js';

export class MailNotConfiguredError extends Error {
	constructor() {
		super('SMTP_URL and MAIL_FROM are not set, so no e-mail can be sent');
	}
}

let transport: Transporter | undefined;

interface Mail {
	to: string;
	replyTo?: string;
	subject: string;
	text: string;
}

/** Sends one e-mail. Without SMTP it logs `summary` in development, and refuses otherwise. */
async function send(mail: Mail, summary: string): Promise<void> {
	if (SMTP_URL && MAIL_FROM) {
		transport ??= createTransport(SMTP_URL);
		await transport.sendMail({ from: MAIL_FROM, ...mail });
		return;
	}
	if (dev || MAIL_LOG_LINKS) {
		console.info(`[mail] ${summary}`);
		return;
	}
	throw new MailNotConfiguredError();
}

export async function sendLoginLink(to: string, link: string, lang: Lang): Promise<void> {
	const t = loginText[lang];
	await send(
		{ to, subject: t.mailSubject, text: t.mailBody(link) },
		`sign-in link for ${to}: ${link}`
	);
}

/**
 * Sends each address an e-mail of its own, so nobody sees the others'. One that
 * fails does not stop the rest. Never throws, and returns how many failed; the log has no
 * addresses.
 */
export async function sendToEach(
	to: string[],
	kind: string,
	mail: { subject: string; text: string },
	deliver: typeof send = send
): Promise<number> {
	let failed = 0;
	for (const address of to) {
		try {
			await deliver({ to: address, ...mail }, `${kind}: ${mail.subject}`);
		} catch (error) {
			failed++;
			// Not the error itself: what a mail server answers often has the address in it.
			const code = (error as { code?: unknown }).code;
			console.error(`[mail] ${kind} failed:`, code ?? (error as Error).name);
		}
	}
	if (failed) console.error(`[mail] ${kind}: ${failed} of ${to.length} not sent`);
	return failed;
}

/** Tells the owners and admins of a group that something was reported. */
export function mailReport(to: string[], group: { group: string; link: string }): Promise<number> {
	return sendToEach(to, 'report', reportMail(group));
}

/** Tells the members an urgent message is for. */
export function mailUrgent(
	to: string[],
	message: Parameters<typeof urgentMail>[0]
): Promise<number> {
	return sendToEach(to, 'urgent message', urgentMail(message));
}

/** Confirms a notice to whoever sent it. */
export function mailReceipt(to: string, lang: Lang, number: string): Promise<number> {
	return sendToEach([to], 'notice receipt', receiptMail(lang, number));
}

/** Tells the sender of a notice what was decided. False if that failed. */
export async function mailDecision(
	to: string,
	lang: LegalLang,
	about: Parameters<typeof decisionMail>[1]
): Promise<boolean> {
	return (await sendToEach([to], 'notice decision', decisionMail(lang, about))) === 0;
}

/** Tells our own address that there is something to review. */
export function mailOperator(to: string, link: string, overdue = 0): Promise<number> {
	return sendToEach([to], 'operator', operatorMail(link, overdue));
}

export interface ContactMessage {
	name: string;
	email: string;
	message: string;
}

/** Sends a message from the contact form to our own address, as plain text; replying answers the visitor. */
export async function sendContactMessage(to: string, from: ContactMessage): Promise<void> {
	const text = `From: ${from.name || '(no name)'} <${from.email}>\n\n${from.message}\n`;
	await send(
		{ to, replyTo: from.email, subject: 'Contact form Closeknit', text },
		`contact message for ${to}:\n${text}`
	);
}
