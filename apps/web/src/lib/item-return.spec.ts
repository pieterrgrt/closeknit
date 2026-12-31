// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { returnState } from './item-return.js';

describe('the return day of a loan', () => {
	it('warns within three days and says it is late after the day has passed', () => {
		expect(returnState('2027-01-11', '2027-01-01')).toBeNull();
		expect(returnState('2027-01-04', '2027-01-01')).toBe('soon');
		expect(returnState('2027-01-01', '2027-01-01')).toBe('soon');
		expect(returnState('2026-12-31', '2027-01-01')).toBe('late');
	});
});
