// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Putting Closeknit on the home screen of a phone. */

import { expect, test } from '@playwright/test';
import { signIn, site } from './people.ts';

interface Icon {
	src: string;
	sizes: string;
	type: string;
	purpose?: string;
}

test('the manifest is served, with icons of the sizes it names', async ({ page, request }) => {
	await page.goto('/?lang=en');
	const href = await page.locator('link[rel="manifest"]').getAttribute('href');
	const response = await request.get(new URL(href!, page.url()).pathname);
	expect(response.status()).toBe(200);
	const manifest = await response.json();
	expect(manifest).toMatchObject({
		name: 'Closeknit',
		short_name: 'Closeknit',
		start_url: '/',
		scope: '/',
		display: 'standalone',
		background_color: '#e4e5d9',
		theme_color: '#e4e5d9'
	});
	expect(
		(manifest.icons as Icon[]).map((i) => [i.sizes, i.purpose ?? 'any'].join(' ')).sort()
	).toEqual(['192x192 any', '512x512 any', '512x512 maskable']);

	for (const icon of manifest.icons as Icon[]) {
		const file = await request.get(icon.src);
		expect(file.status(), icon.src).toBe(200);
		expect(file.headers()['content-type'], icon.src).toContain(icon.type);
		// Width and height are in the first chunk of a PNG.
		const data = await file.body();
		expect(`${data.readUInt32BE(16)}x${data.readUInt32BE(20)}`, icon.src).toBe(icon.sizes);
	}
});

test('the installed app opens on the groups of who is signed in', async ({ browser }) => {
	const page = await signIn(browser, 'thuisscherm');
	await page.goto(`${site}/`);
	await expect(page).toHaveURL(`${site}/groepen`);
	await page.goto(`${site}/?lang=nl`);
	await expect(page).toHaveURL(`${site}/groepen?lang=nl`);
});
