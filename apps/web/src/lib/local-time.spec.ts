// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { parseLocalDate, parseLocalInput, toLocalDate, toLocalInput } from './local-time.js';

describe('local time', () => {
	it('reads winter and summer time', () => {
		expect(parseLocalInput('2027-01-15T19:30')?.toISOString()).toBe('2027-01-15T18:30:00.000Z');
		expect(parseLocalInput('2027-07-15T19:30:00')?.toISOString()).toBe('2027-07-15T17:30:00.000Z');
	});

	it('knows the hours around the change of the clock', () => {
		expect(parseLocalInput('2027-03-28T01:59')?.toISOString()).toBe('2027-03-28T00:59:00.000Z');
		expect(parseLocalInput('2027-03-28T02:30')).toBeNull();
		expect(parseLocalInput('2027-03-28T03:00')?.toISOString()).toBe('2027-03-28T01:00:00.000Z');
		expect(parseLocalInput('2027-10-31T02:30')?.toISOString()).toBe('2027-10-31T00:30:00.000Z');
	});

	it('refuses what is not a moment', () => {
		for (const value of [
			'',
			'morgen',
			'2027-02-30T10:00',
			'2027-13-01T10:00',
			'2027-01-01',
			null
		]) {
			expect(parseLocalInput(value)).toBeNull();
		}
	});

	it('goes back to the same text, also at midnight', () => {
		for (const value of ['2027-01-01T00:00', '2027-06-30T23:59']) {
			expect(toLocalInput(parseLocalInput(value)!)).toBe(value);
		}
	});

	it('reads and writes dates in Europe/Amsterdam', () => {
		expect(toLocalDate(new Date('2027-01-15T23:30:00Z'))).toBe('2027-01-16');
		expect(toLocalDate(new Date('2027-07-15T22:30:00Z'))).toBe('2027-07-16');
		for (const value of ['2027-01-01', '2027-02-28', '2028-02-29']) {
			expect(parseLocalDate(value)).toBe(value);
		}
		for (const value of ['', 'morgen', '2027-02-30', '2027-13-01', '15-01-2027', null]) {
			expect(parseLocalDate(value)).toBeNull();
		}
	});
});
