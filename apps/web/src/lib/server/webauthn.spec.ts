// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it, vi } from 'vitest';

vi.mock('$app/env/private', () => ({ ORIGIN: 'https://pantoffel.app' }));

const { CHALLENGE_MS, ChallengeStore, passkeyName, relyingParty, userHandle } =
	await import('./webauthn.ts');

describe('ChallengeStore', () => {
	it('hands a challenge back once, for the same purpose and user', () => {
		const store = new ChallengeStore();
		const key = store.put({ challenge: 'c1', purpose: 'register', userId: 'u1' });
		expect(store.take(key, 'register', 'u1')).toBe('c1');
		expect(store.take(key, 'register', 'u1')).toBeNull();
	});

	it('refuses another purpose or user, and uses the challenge up anyway', () => {
		const store = new ChallengeStore();
		const a = store.put({ challenge: 'c', purpose: 'register', userId: 'u1' });
		expect(store.take(a, 'login', null)).toBeNull();
		expect(store.take(a, 'register', 'u1')).toBeNull();
		const b = store.put({ challenge: 'c', purpose: 'register', userId: 'u1' });
		expect(store.take(b, 'register', 'u2')).toBeNull();
		expect(store.take(undefined, 'login', null)).toBeNull();
	});

	it('forgets challenges after five minutes', () => {
		let now = 0;
		const store = new ChallengeStore(10, () => now);
		const key = store.put({ challenge: 'c', purpose: 'login', userId: null });
		now = CHALLENGE_MS;
		expect(store.take(key, 'login', null)).toBeNull();
	});

	it('stays within its size, dropping the oldest', () => {
		const store = new ChallengeStore(2);
		const first = store.put({ challenge: '1', purpose: 'login', userId: null });
		const second = store.put({ challenge: '2', purpose: 'login', userId: null });
		const third = store.put({ challenge: '3', purpose: 'login', userId: null });
		expect(store.take(first, 'login', null)).toBeNull();
		expect(store.take(second, 'login', null)).toBe('2');
		expect(store.take(third, 'login', null)).toBe('3');
	});
});

describe('relyingParty', () => {
	it('follows ORIGIN, not the request', () => {
		expect(relyingParty('https://evil.example')).toEqual({
			id: 'pantoffel.app',
			origin: 'https://pantoffel.app',
			name: 'Pantoffel'
		});
	});
});

describe('passkeyName', () => {
	it('names the device', () => {
		expect(
			passkeyName('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15')
		).toBe('iPhone');
		expect(passkeyName('Mozilla/5.0 (Linux; Android 15; Pixel 9)')).toBe('Android');
		expect(passkeyName('Mozilla/5.0 (Windows NT 10.0; Win64; x64)')).toBe('Windows');
		expect(passkeyName(null)).toBe('Passkey');
	});
});

describe('userHandle', () => {
	it('is the 16 bytes of the UUID', () => {
		const bytes = userHandle('00112233-4455-6677-8899-aabbccddeeff');
		expect(bytes.length).toBe(16);
		expect(bytes[0]).toBe(0x00);
		expect(bytes[15]).toBe(0xff);
	});
});
