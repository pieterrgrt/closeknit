// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * A fixed-window counter kept in memory. Enough for one app process; the
 * counts reset when the app restarts.
 */
export class RateLimiter {
	readonly #hits = new Map<string, { count: number; resetAt: number }>();

	constructor(
		readonly limit: number,
		readonly windowMs: number,
		readonly now: () => number = Date.now
	) {}

	/** Counts one attempt for `key`; returns false once the limit is reached. */
	take(key: string): boolean {
		const now = this.now();
		if (this.#hits.size > 10_000) this.#prune(now);
		const entry = this.#hits.get(key);
		if (!entry || entry.resetAt <= now) {
			this.#hits.set(key, { count: 1, resetAt: now + this.windowMs });
			return true;
		}
		if (entry.count >= this.limit) return false;
		entry.count++;
		return true;
	}

	#prune(now: number): void {
		for (const [key, entry] of this.#hits) if (entry.resetAt <= now) this.#hits.delete(key);
	}
}

const QUARTER_HOUR = 15 * 60 * 1000;

/** Sign-in links per e-mail address: three per quarter of an hour. */
export const linksPerEmail = new RateLimiter(3, QUARTER_HOUR);
/** Sign-in links per IP address: ten per quarter of an hour (a shared house has one IP). */
export const linksPerIp = new RateLimiter(10, QUARTER_HOUR);
