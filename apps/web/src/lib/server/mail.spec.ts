// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest';
import { urgentMail } from '#lib/i18n/board.js';

vi.mock('$app/env', () => ({ dev: false }));
vi.mock('$app/env/private', () => ({ MAIL_FROM: '', MAIL_LOG_LINKS: false, SMTP_URL: '' }));
const { sendToEach } = await import('./mail.ts');

describe('sendToEach', () => {
	afterEach(() => vi.restoreAllMocks());

	it('sends one e-mail per address, goes on after a failure, and logs no address', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const sent: string[] = [];
		const failed = await sendToEach(
			['a@example.eu', 'b@example.eu', 'c@example.eu'],
			'test',
			{ subject: 'S', text: 'T' },
			async ({ to }) => {
				if (to.startsWith('b')) throw new Error(`550 no such user <${to}>`);
				sent.push(to);
			}
		);
		expect(failed).toBe(1);
		expect(sent).toEqual(['a@example.eu', 'c@example.eu']);
		expect(log).toHaveBeenLastCalledWith('[mail] test: 1 of 3 not sent');
		expect(JSON.stringify(log.mock.calls)).not.toContain('@');
	});
});

describe('urgentMail', () => {
	it('has the writer, the title and the link, in both languages', () => {
		const link = 'https://ahorn12.pantoffel.app/prikbord/1';
		const mail = urgentMail({ group: 'Ahorn 12', author: null, title: 'Lekkage', link });
		expect(mail.subject).toBe('Dringend / Urgent: Lekkage');
		expect(mail.text).toContain('Iemand plaatste iets dringends');
		expect(mail.text).toContain('Someone posted something urgent');
		expect(mail.text.split(link)).toHaveLength(3);
	});
});
