// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Every limiter there is, so that `pruneLimiters()` misses none. */
const limiters: RateLimiter[] = [];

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
	) {
		limiters.push(this);
	}

	/** Counts one attempt for `key`; returns false once the limit is reached. */
	take(key: string): boolean {
		const now = this.now();
		if (this.#hits.size > 10_000) this.prune();
		const entry = this.#hits.get(key);
		if (!entry || entry.resetAt <= now) {
			this.#hits.set(key, { count: 1, resetAt: now + this.windowMs });
			return true;
		}
		if (entry.count >= this.limit) return false;
		entry.count++;
		return true;
	}

	/** The number of counters in memory. */
	get size(): number {
		return this.#hits.size;
	}

	/** Forgets every counter whose window is over. */
	prune(): void {
		const now = this.now();
		for (const [key, entry] of this.#hits) if (entry.resetAt <= now) this.#hits.delete(key);
	}
}

/** Forgets the counters of every limiter whose window is over: the keys are addresses and user ids. */
export function pruneLimiters(): void {
	for (const limiter of limiters) limiter.prune();
}

/**
 * Whether an address is loopback or private. Behind the proxy on the server the
 * app may only see the proxy's address; counting that per IP would let eleven
 * requests from anyone block signing in for everybody.
 */
export function isPrivateAddress(address: string): boolean {
	const ip = address.toLowerCase().replace(/^::ffff:/, '');
	return (
		ip === '::1' ||
		/^(127|10)\./.test(ip) ||
		/^192\.168\./.test(ip) ||
		/^172\.(1[6-9]|2\d|3[01])\./.test(ip) ||
		/^f[cd][0-9a-f]{2}:/.test(ip)
	);
}

const QUARTER_HOUR = 15 * 60 * 1000;
const DAY = 24 * 60 * 60 * 1000;

/** Sign-in links per e-mail address: three per quarter of an hour. */
export const linksPerEmail = new RateLimiter(3, QUARTER_HOUR);
/** Sign-in links per public IP address: ten per quarter of an hour (a shared house has one IP). */
export const linksPerIp = new RateLimiter(10, QUARTER_HOUR);
/** All sign-in links together: a ceiling on the mail the server sends. */
export const linksOverall = new RateLimiter(200, QUARTER_HOUR);
/** Passkey sign-in attempts per public IP address: thirty per quarter of an hour. */
export const passkeyAttemptsPerIp = new RateLimiter(30, QUARTER_HOUR);
/** Messages and replies per user, over all groups: thirty per quarter of an hour. */
export const writesPerUser = new RateLimiter(30, QUARTER_HOUR);
/** Urgent messages, each an e-mail to many: three per user per day, and ten per group. */
export const urgentPerUser = new RateLimiter(3, DAY);
export const urgentPerGroup = new RateLimiter(10, DAY);
/** E-mails to the admins about new reports: ten rounds per group per quarter of an hour. */
export const reportMailsPerGroup = new RateLimiter(10, QUARTER_HOUR);
/** Chat messages per user, over all groups: 120 per quarter of an hour. */
export const chatPerUser = new RateLimiter(120, QUARTER_HOUR);
/** New activities per user: twenty per quarter of an hour. */
export const eventsPerUser = new RateLimiter(20, QUARTER_HOUR);
/** Answers to activities per user: sixty per quarter of an hour. */
export const attendancePerUser = new RateLimiter(60, QUARTER_HOUR);
/** New polls per user: ten per quarter of an hour. */
export const pollsPerUser = new RateLimiter(10, QUARTER_HOUR);
/** Votes per user: sixty per quarter of an hour. */
export const votesPerUser = new RateLimiter(60, QUARTER_HOUR);
/** New things in the lending corner per user: twenty per quarter of an hour. */
export const itemsPerUser = new RateLimiter(20, QUARTER_HOUR);
/** Requests for things per user: forty per quarter of an hour. */
export const requestsPerUser = new RateLimiter(40, QUARTER_HOUR);
/** Changes to the page about the building per user: twenty per quarter of an hour. */
export const buildingEditsPerUser = new RateLimiter(20, QUARTER_HOUR);
/** Deleting an account or group, or handing a group over, per user: ten per quarter of an hour. */
export const deletesPerUser = new RateLimiter(10, QUARTER_HOUR);
/** Changing one's own group settings per user: ten per quarter of an hour. */
export const settingsPerUser = new RateLimiter(10, QUARTER_HOUR);
/** Contact form messages per public IP address: five per hour. */
export const contactPerIp = new RateLimiter(5, 4 * QUARTER_HOUR);
/** All contact form messages together: twenty per hour, so that a bot cannot fill the mailbox. */
export const contactOverall = new RateLimiter(20, 4 * QUARTER_HOUR);
/** Notices without an account per public IP address: five per hour. */
export const noticesPerIp = new RateLimiter(5, 4 * QUARTER_HOUR);
/** All those notices together: thirty per hour. */
export const noticesOverall = new RateLimiter(30, 4 * QUARTER_HOUR);
/** Confirmations of a notice per e-mail address: five per day, as anyone can type any address. */
export const receiptsPerAddress = new RateLimiter(5, 96 * QUARTER_HOUR);
/** Requests for a calendar subscription link per token (keyed by its hash): thirty per minute. */
export const feedPerToken = new RateLimiter(30, 60 * 1000);
