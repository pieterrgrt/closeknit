// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { RateLimiter } from './rate-limit.ts';

describe('RateLimiter', () => {
	it('allows up to the limit per window, per key', () => {
		let now = 0;
		const limiter = new RateLimiter(2, 1000, () => now);
		expect(limiter.take('a')).toBe(true);
		expect(limiter.take('a')).toBe(true);
		expect(limiter.take('a')).toBe(false);
		expect(limiter.take('b')).toBe(true);
		now = 1000;
		expect(limiter.take('a')).toBe(true);
	});
});
