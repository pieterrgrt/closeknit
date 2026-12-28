// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { cookieDomain, groupLabel, groupUrl, siteRoot } from './site.ts';

const root = new URL('https://pantoffel.app');

describe('site addresses', () => {
	it('takes the site from ORIGIN, not from the request', () => {
		expect(siteRoot(new URL('https://evil.example/x'), 'https://pantoffel.app').host).toBe(
			'pantoffel.app'
		);
		for (const host of ['pantoffel.localhost:5173', 'hof.pantoffel.localhost:5173']) {
			expect(siteRoot(new URL(`http://${host}/leden`), undefined).origin).toBe(
				'http://pantoffel.localhost:5173'
			);
		}
	});

	it('reads the group from the host name', () => {
		expect(groupLabel('ahorn12.pantoffel.app', root)).toBe('ahorn12');
		for (const host of ['pantoffel.app', 'www.pantoffel.app', 'web', 'notpantoffel.app']) {
			expect(groupLabel(host, root), host).toBeNull();
		}
	});

	it('builds group addresses with the port of the site', () => {
		expect(groupUrl(root, 'hof')).toBe('https://hof.pantoffel.app/');
		expect(groupUrl(new URL('http://pantoffel.localhost:4173'), 'hof', '/leden')).toBe(
			'http://hof.pantoffel.localhost:4173/leden'
		);
	});

	it('shares the cookie with the groups, but never with another host', () => {
		expect(cookieDomain(new URL('https://pantoffel.app/'), root)).toBe('pantoffel.app');
		expect(cookieDomain(new URL('https://hof.pantoffel.app/'), root)).toBe('pantoffel.app');
		expect(cookieDomain(new URL('https://evil.example/'), root)).toBeUndefined();
		const ip = new URL('http://127.0.0.1:3000');
		expect(cookieDomain(ip, ip)).toBeUndefined();
	});
});
