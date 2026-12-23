// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest';
import { RateLimiter } from './rate-limit.ts';

vi.mock('#lib/server/db.js', () => ({ getDb: () => ({}) }));
const { cleanUp } = await import('./retention.ts');

describe('cleanUp', () => {
	afterEach(() => vi.restoreAllMocks());

	it('forgets old counters and survives a database that fails', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		let now = 0;
		const limiter = new RateLimiter(1, 1000, () => now);
		limiter.take('noor@example.eu');
		now = 1000;
		await cleanUp(() => Promise.reject(new Error('no database')));
		expect(limiter.size).toBe(0);
		expect(log).toHaveBeenCalledOnce();
	});
});
