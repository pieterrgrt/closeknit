// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { decisionMail } from './notices.js';

describe('decisionMail', () => {
	const about = { number: '1a2b3c4d', reason: 'Grund', contact: 'post@example.org' };

	it('is in German for a notice in German, with the reasons and what to do next', () => {
		const mail = decisionMail('de', { ...about, decision: 'removed', deleted: true });
		expect(mail.subject).toBe('Entscheidung über deine Meldung bei Pantoffel (1a2b3c4d)');
		expect(mail.text).toContain('wurde gelöscht');
		expect(mail.text).toContain('Die Begründung:\nGrund');
		expect(mail.text).toContain('post@example.org');
	});

	it('says only that something was deleted if it was', () => {
		const text = (decision: 'removed' | 'kept') =>
			decisionMail('de', { ...about, decision, deleted: false }).text;
		expect(text('removed')).toContain('löschen wir es von Hand');
		expect(text('removed')).not.toContain('wurde gelöscht');
		expect(text('kept')).toContain('bleibt stehen');
	});
});
