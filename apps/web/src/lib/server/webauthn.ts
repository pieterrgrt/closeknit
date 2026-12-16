// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Passkeys (WebAuthn) on the server: who the relying party is, and the
 * challenges handed out between "options" and "verify".
 */

import type { Cookies } from '@sveltejs/kit';
import { generateToken } from '@closeknit/db';
import { ORIGIN } from '$app/env/private';

/**
 * The relying party. Passkeys are bound to the host name of ORIGIN, so they
 * keep working when groups move to subdomains of that host.
 */
export function relyingParty(requestOrigin: string): { id: string; origin: string; name: string } {
	const origin = new URL(ORIGIN ?? requestOrigin).origin;
	return { id: new URL(origin).hostname, origin, name: 'Closeknit' };
}

/** How long someone has to finish with the passkey dialog. */
export const CHALLENGE_MS = 5 * 60 * 1000;

interface Pending {
	challenge: string;
	purpose: 'register' | 'login';
	userId: string | null;
	expiresAt: number;
}

/**
 * Challenges in memory, each usable once. Enough for one app process; a restart
 * only means pressing the button again. The browser holds a random key to its
 * challenge in an HttpOnly cookie.
 */
export class ChallengeStore {
	readonly #pending = new Map<string, Pending>();

	constructor(
		readonly max = 10_000,
		readonly now: () => number = Date.now
	) {}

	/** Stores a challenge; returns the key for the cookie. */
	put(entry: Omit<Pending, 'expiresAt'>): string {
		const now = this.now();
		if (this.#pending.size >= this.max) {
			for (const [key, e] of this.#pending) if (e.expiresAt <= now) this.#pending.delete(key);
			// Still full: drop the oldest, so a flood of requests cannot grow memory.
			while (this.#pending.size >= this.max) {
				this.#pending.delete(this.#pending.keys().next().value!);
			}
		}
		const key = generateToken();
		this.#pending.set(key, { ...entry, expiresAt: now + CHALLENGE_MS });
		return key;
	}

	/** Takes a challenge out; null if unknown, expired, or for another purpose or user. */
	take(key: string | undefined, purpose: Pending['purpose'], userId: string | null): string | null {
		if (!key) return null;
		const entry = this.#pending.get(key);
		this.#pending.delete(key);
		if (!entry || entry.expiresAt <= this.now()) return null;
		if (entry.purpose !== purpose || entry.userId !== userId) return null;
		return entry.challenge;
	}
}

export const challenges = new ChallengeStore();

export const CHALLENGE_COOKIE = 'closeknit_webauthn';

export function setChallengeCookie(cookies: Cookies, key: string): void {
	cookies.set(CHALLENGE_COOKIE, key, {
		path: '/passkey',
		httpOnly: true,
		sameSite: 'strict',
		maxAge: CHALLENGE_MS / 1000
	});
}

/** Reads and clears the challenge cookie. */
export function takeChallengeCookie(cookies: Cookies): string | undefined {
	const key = cookies.get(CHALLENGE_COOKIE);
	cookies.delete(CHALLENGE_COOKIE, { path: '/passkey' });
	return key;
}

/** A name for a new passkey, from the device it was made on. */
export function passkeyName(userAgent: string | null): string {
	const ua = userAgent ?? '';
	if (/iPhone/.test(ua)) return 'iPhone';
	if (/iPad/.test(ua)) return 'iPad';
	if (/Android/.test(ua)) return 'Android';
	if (/Macintosh|Mac OS X/.test(ua)) return 'Mac';
	if (/Windows/.test(ua)) return 'Windows';
	if (/CrOS/.test(ua)) return 'Chromebook';
	if (/Linux/.test(ua)) return 'Linux';
	return 'Passkey';
}

export const toBase64Url = (bytes: Uint8Array): string => Buffer.from(bytes).toString('base64url');
export const fromBase64Url = (text: string): Uint8Array<ArrayBuffer> =>
	new Uint8Array(Buffer.from(text, 'base64url'));

/** A user id (UUID) as the 16 bytes WebAuthn stores as the user handle. */
export const userHandle = (userId: string): Uint8Array<ArrayBuffer> =>
	new Uint8Array(Buffer.from(userId.replaceAll('-', ''), 'hex'));
