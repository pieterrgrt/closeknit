// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { cookieDomain, groupLabel, groupUrl, siteRoot } from './site.ts';

const root = new URL('https://closeknit.eu');

describe('site addresses', () => {
	it('takes the site from ORIGIN, not from the request', () => {
		expect(siteRoot(new URL('https://evil.example/x'), 'https://closeknit.eu').host).toBe(
			'closeknit.eu'
		);
		for (const host of ['closeknit.localhost:5173', 'hof.closeknit.localhost:5173']) {
			expect(siteRoot(new URL(`http://${host}/leden`), undefined).origin).toBe(
				'http://closeknit.localhost:5173'
			);
		}
	});

	it('reads the group from the host name', () => {
		expect(groupLabel('marchlewski63.closeknit.eu', root)).toBe('marchlewski63');
		for (const host of ['closeknit.eu', 'www.closeknit.eu', 'web', 'notcloseknit.eu']) {
			expect(groupLabel(host, root), host).toBeNull();
		}
	});

	it('builds group addresses with the port of the site', () => {
		expect(groupUrl(root, 'hof')).toBe('https://hof.closeknit.eu/');
		expect(groupUrl(new URL('http://closeknit.localhost:4173'), 'hof', '/leden')).toBe(
			'http://hof.closeknit.localhost:4173/leden'
		);
	});

	it('shares the cookie with the groups, but never with another host', () => {
		expect(cookieDomain(new URL('https://closeknit.eu/'), root)).toBe('closeknit.eu');
		expect(cookieDomain(new URL('https://hof.closeknit.eu/'), root)).toBe('closeknit.eu');
		expect(cookieDomain(new URL('https://evil.example/'), root)).toBeUndefined();
		const ip = new URL('http://127.0.0.1:3000');
		expect(cookieDomain(ip, ip)).toBeUndefined();
	});
});
