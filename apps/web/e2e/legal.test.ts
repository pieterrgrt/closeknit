// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';

test('the sign-in page links to the privacy statement', async ({ page }) => {
	await page.goto('/inloggen?lang=nl');
	await page.getByRole('link', { name: 'privacyverklaring' }).click();
	await expect(page).toHaveURL(/\/privacy\?lang=nl$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
});

for (const path of ['/privacy', '/impressum']) {
	for (const lang of ['nl', 'en']) {
		test(`${path} in ${lang} fits a phone and names a contact`, async ({ page }) => {
			await page.setViewportSize({ width: 390, height: 844 });
			const response = await page.goto(`${path}?lang=${lang}`);
			expect(response?.status()).toBe(200);
			await expect(page.locator('main')).toContainText('pieter@regoort.me');
			const width = await page.evaluate(() => document.documentElement.scrollWidth);
			expect(width).toBe(390);
		});
	}
}
