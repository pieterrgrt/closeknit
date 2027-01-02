// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { joinNames, percentage } from './format';

describe('joinNames', () => {
	it('handles no, one and two names', () => {
		expect(joinNames([])).toBe('');
		expect(joinNames(['Mira'])).toBe('Mira');
		expect(joinNames(['Mira', 'Jonas'])).toBe('Mira en Jonas');
	});

	it('lists three names in full', () => {
		expect(joinNames(['Mira', 'Jonas', 'Lena'])).toBe('Mira, Jonas en Lena');
	});

	it('summarises longer lists', () => {
		expect(joinNames(['Mira', 'Jonas', 'Lena', 'Sam'])).toBe('Mira, Jonas en 2 anderen');
		expect(joinNames(['a', 'b', 'c', 'd', 'e', 'f'])).toBe('a, b en 4 anderen');
	});

	it('joins in English', () => {
		expect(joinNames(['Mira', 'Jonas'], 'en')).toBe('Mira and Jonas');
		expect(joinNames(['Mira', 'Jonas', 'Lena'], 'en')).toBe('Mira, Jonas and Lena');
		expect(joinNames(['Mira', 'Jonas', 'Lena', 'Sam'], 'en')).toBe('Mira, Jonas and 2 others');
		expect(joinNames(['a', 'b', 'c', 'd', 'e', 'f'], 'en')).toBe('a, b and 4 others');
		expect(joinNames(['Mira', 'Jonas'], 'de')).toBe('Mira und Jonas');
		expect(joinNames(['a', 'b', 'c', 'd', 'e', 'f'], 'de')).toBe('a, b und 4 weitere');
		expect(joinNames(['Mira', 'Jonas'], 'fr')).toBe('Mira et Jonas');
		expect(joinNames(['a', 'b', 'c', 'd', 'e', 'f'], 'fr')).toBe('a, b et 4 autres');
		expect(joinNames(['Mira', 'Jonas'], 'es')).toBe('Mira y Jonas');
		expect(joinNames(['a', 'b', 'c', 'd', 'e', 'f'], 'es')).toBe('a, b y 4 otros');
		expect(joinNames(['Mira', 'Jonas'], 'it')).toBe('Mira e Jonas');
		expect(joinNames(['a', 'b', 'c', 'd', 'e', 'f'], 'it')).toBe('a, b e 4 altri');
	});
});

describe('percentage', () => {
	it('rounds and survives zero votes', () => {
		expect(percentage(1, 3)).toBe(33);
		expect(percentage(0, 0)).toBe(0);
	});
});
