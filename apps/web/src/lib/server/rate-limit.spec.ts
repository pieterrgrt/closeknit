// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { isPrivateAddress, RateLimiter } from './rate-limit.ts';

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

	it('forgets only counters whose window is over', () => {
		let now = 0;
		const limiter = new RateLimiter(1, 1000, () => now);
		limiter.take('old');
		now = 500;
		limiter.take('new');
		now = 1000;
		limiter.prune();
		expect(limiter.size).toBe(1);
		expect(limiter.take('new')).toBe(false);
	});
});

describe('isPrivateAddress', () => {
	it('recognises loopback and private ranges, not public addresses', () => {
		for (const ip of [
			'127.0.0.1',
			'::1',
			'10.1.2.3',
			'172.18.0.2',
			'192.168.1.5',
			'::ffff:172.20.0.3',
			'fd12::1'
		])
			expect(isPrivateAddress(ip), ip).toBe(true);
		for (const ip of ['45.8.133.138', '172.32.0.1', '2a01:4f8::1', '::ffff:8.8.8.8'])
			expect(isPrivateAddress(ip), ip).toBe(false);
	});
});
