// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it, vi } from 'vitest';
import { RateLimiter } from './rate-limit.ts';

vi.mock('#lib/server/db.js', () => ({ getDb: () => ({}) }));
vi.mock('#lib/server/mail.js', () => ({ mailOperator: vi.fn() }));
vi.mock('$app/env/private', () => ({ ORIGIN: 'https://pantoffel.app' }));
const { cleanUp, passOnOverdue } = await import('./retention.ts');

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

describe('passOnOverdue', () => {
	afterEach(() => vi.restoreAllMocks());

	it('tells only when there is something, and survives a database that fails', async () => {
		const log = vi.spyOn(console, 'error').mockImplementation(() => {});
		const tell = vi.fn(() => Promise.resolve(0));
		await passOnOverdue(() => Promise.resolve(0), tell);
		expect(tell).not.toHaveBeenCalled();
		await passOnOverdue(() => Promise.resolve(2), tell);
		expect(tell).toHaveBeenCalledExactlyOnceWith(2);
		await passOnOverdue(() => Promise.reject(new Error('no database')), tell);
		expect(log).toHaveBeenCalledOnce();
	});
});
