// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';

test('the sign-in page links to the privacy statement', async ({ page }) => {
	await page.goto('/inloggen?lang=nl');
	await page.getByRole('link', { name: 'privacyverklaring' }).click();
	await expect(page).toHaveURL(/\/privacy\?lang=nl$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
});

for (const path of ['/privacy', '/impressum', '/contact']) {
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

for (const [lang, title] of [
	['nl', 'Voorwaarden'],
	['en', 'Terms']
]) {
	test(`the footer leads to the terms in ${lang}, which fit a phone`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(`/inloggen?lang=${lang}`);
		await page.getByRole('contentinfo').getByRole('link', { name: title }).click();
		await expect(page).toHaveURL(new RegExp(`/voorwaarden\\?lang=${lang}$`));
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
	});
}

test('the contact form checks, keeps what was typed, and confirms', async ({ page }) => {
	await page.goto('/impressum?lang=nl');
	await page.getByRole('link', { name: 'contactformulier', exact: true }).click();
	await expect(page).toHaveURL(/\/contact\?lang=nl$/);
	await page.getByLabel('E-mailadres').fill('ada,eve@example.org');
	await page.getByLabel('Bericht').fill('Klopt dit?');
	await page.locator('form').evaluate((form: HTMLFormElement) => (form.noValidate = true));
	await page.getByRole('button', { name: 'Versturen' }).click();
	await expect(page.getByRole('alert')).toHaveText('Vul een geldig e-mailadres in.');
	await expect(page.getByLabel('Bericht')).toHaveValue('Klopt dit?');
	await page.getByLabel('E-mailadres').fill('ada@example.org');
	await page.getByRole('button', { name: 'Versturen' }).click();
	await expect(page.getByRole('status')).toHaveText(/Je bericht is verstuurd/);
});
