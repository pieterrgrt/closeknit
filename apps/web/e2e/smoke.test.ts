// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';

test('the health check reaches the database', async ({ request }) => {
	const response = await request.get('/healthz');
	expect(response.status()).toBe(200);
	expect(await response.json()).toEqual({ status: 'ok' });
});

test('pages only allow resources from our own origin', async ({ request }) => {
	const response = await request.get('/demo');
	const csp = response.headers()['content-security-policy'] ?? '';
	expect(csp).toContain("default-src 'self'");
	expect(csp).toContain("frame-ancestors 'none'");
	expect(csp).not.toMatch(/https?:/);
	expect(csp).not.toContain('unsafe-inline');
	expect(response.headers()['x-content-type-options']).toBe('nosniff');
});

test('the icons are served', async ({ request }) => {
	for (const [path, type] of [
		['/favicon.ico', 'image/'],
		['/favicon.svg', 'image/svg+xml'],
		['/apple-touch-icon.png', 'image/png'],
		['/icon-192.png', 'image/png'],
		['/icon-512.png', 'image/png'],
		['/icon-maskable-512.png', 'image/png'],
		['/manifest.json', 'application/json'],
		['/og.png', 'image/png']
	]) {
		const response = await request.get(path);
		expect(response.status(), path).toBe(200);
		expect(response.headers()['content-type'], path).toContain(type);
	}
});
