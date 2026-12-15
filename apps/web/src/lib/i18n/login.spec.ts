// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { pickLang } from './login.ts';

describe('pickLang', () => {
	it('prefers the query, then Accept-Language, then English', () => {
		expect(pickLang('nl', 'en-GB')).toBe('nl');
		expect(pickLang(null, 'de-DE,nl;q=0.8,en;q=0.5')).toBe('nl');
		expect(pickLang(null, 'en-US,nl;q=0.8')).toBe('en');
		expect(pickLang('fr', 'fr-FR')).toBe('en');
		expect(pickLang(null, null)).toBe('en');
	});
});
