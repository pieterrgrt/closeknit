// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { likePattern } from '@closeknit/db';
import {
	LIMITS,
	checkSlug,
	cleanLine,
	cleanSearch,
	cleanText,
	parseCapacity,
	parseFloors,
	slugify
} from './group-input.ts';
import { safeNext } from './server/next.ts';

describe('group input', () => {
	it('keeps lines apart in a message, and drops what does not belong in it', () => {
		expect(cleanText(' Hoi\r\n\r\n\r\n\r\nburen  \n- één\u0000\u202e ', 100)).toBe(
			'Hoi\n\nburen\n- één'
		);
		// A browser counts a line break as one character and sends two.
		expect(cleanText('a\r\nb', 3)).toBe('a\nb');
		expect(cleanText('abcd', 3)).toBeNull();
		expect(cleanText(' \n ', 3)).toBe('');
		expect(cleanText(null, 3)).toBe('');
	});

	it('turns a name into an address that passes the check', () => {
		expect(slugify('Café Oost 12')).toBe('cafe-oost-12');
		expect(slugify('  Ahornstraße 12! ')).toBe('ahornstrasse-12');
		const long = slugify('a'.repeat(39) + ' bcd');
		expect(long).toBe('a'.repeat(39));
		expect(checkSlug(long)).toBeNull();
	});

	it('refuses malformed and reserved addresses', () => {
		expect(checkSlug('ahorn12')).toBeNull();
		for (const bad of ['', 'ab', 'Hof', '-hof', 'hof-', 'h.of', 'xn--hof', 'a'.repeat(41)]) {
			expect(checkSlug(bad), bad).toBe('slugFormat');
		}
		expect(checkSlug('mail')).toBe('slugReserved');
	});

	it('cleans names to one visible line', () => {
		expect(cleanLine('  Noor \n de\tVries ', 60)).toBe('Noor de Vries');
		expect(cleanLine('a‮b', 60)).toBe('a b');
		expect(cleanLine('   ', 60)).toBeNull();
		expect(cleanLine('x'.repeat(61), 60)).toBeNull();
		expect(cleanLine(null, 60)).toBeNull();
	});

	it('cleans search text to one line of at most a hundred characters', () => {
		expect(cleanSearch('  Ladder \n te leen  ')).toBe('Ladder te leen');
		expect(cleanSearch('x'.repeat(150))).toHaveLength(LIMITS.search);
		expect(cleanSearch(null)).toBe('');
		expect(likePattern('50%_\\')).toBe('%50\\%\\_\\\\%');
	});

	it('reads floors one per line', () => {
		expect(parseFloors('Begane grond\r\n\r\n1e verdieping\n1e verdieping\n')).toEqual([
			'Begane grond',
			'1e verdieping'
		]);
		expect(parseFloors('x'.repeat(61))).toBeNull();
		expect(parseFloors(null)).toEqual([]);
	});

	it('reads an optional maximum number of people', () => {
		expect(parseCapacity('')).toBeNull();
		expect(parseCapacity('  ')).toBeNull();
		expect(parseCapacity(null)).toBeNull();
		expect(parseCapacity('1')).toBe(1);
		expect(parseCapacity(' 12 ')).toBe(12);
		expect(parseCapacity('500')).toBe(500);
		for (const bad of ['0', '501', '-1', '2.5', 'tien', '1e2']) {
			expect(parseCapacity(bad), bad).toBeUndefined();
		}
	});
});

describe('safeNext', () => {
	it('only allows our own pages', () => {
		const invite = `/uitnodiging/${'a'.repeat(43)}`;
		for (const ok of ['/groepen', '/groepen/nieuw', invite]) expect(safeNext(ok)).toBe(ok);
		for (const bad of [
			null,
			'',
			'//evil.example',
			'https://evil.example',
			'/groepen/..//evil',
			'/demo',
			`${invite}?x`
		]) {
			expect(safeNext(bad), String(bad)).toBeNull();
		}
	});
});
