// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { pickLang } from './login.ts';

describe('pickLang', () => {
	it('prefers the query, then Accept-Language, then English', () => {
		expect(pickLang('nl', 'en-GB')).toBe('nl');
		expect(pickLang(null, 'pt-PT,nl;q=0.8,en;q=0.5')).toBe('nl');
		expect(pickLang(null, 'es-ES,nl;q=0.8')).toBe('es');
		expect(pickLang(null, 'it-IT,it;q=0.9')).toBe('it');
		expect(pickLang('it', null)).toBe('it');
		expect(pickLang('de', null)).toBe('de');
		expect(pickLang(null, 'de-DE,de;q=0.9')).toBe('de');
		expect(pickLang(null, 'de-DE,nl;q=0.8')).toBe('de');
		expect(pickLang('fr', 'en-GB')).toBe('fr');
		expect(pickLang(null, 'fr-FR,fr;q=0.9')).toBe('fr');
		expect(pickLang(null, 'fr-FR,nl;q=0.8,en;q=0.5')).toBe('fr');
		expect(pickLang(null, 'en-US,nl;q=0.8')).toBe('en');
		expect(pickLang(null, null)).toBe('en');
	});
});
