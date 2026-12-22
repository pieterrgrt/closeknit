// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';

for (const [lang, title, first] of [
	['nl', 'Wat er werkt', 'Ladder te leen, 3 meter'],
	['en', 'What works', 'Ladder to borrow, 3 metres']
] as const) {
	test(`the home page in ${lang}: a window shows what is behind it`, async ({ page }) => {
		const errors: string[] = [];
		page.on('console', (m) => {
			if (m.type() === 'error') errors.push(m.text());
		});
		await page.setViewportSize({ width: 390, height: 664 });
		await page.goto(`/?lang=${lang}`);
		await expect(page.locator('html')).toHaveAttribute('lang', lang);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Closeknit');
		await expect(page.getByRole('heading', { name: title })).toBeAttached();

		const house = page.getByRole('group');
		await expect(house.getByRole('button')).toHaveCount(9);
		const window = house.getByRole('button', { name: `c: ${first}` });
		await window.click();
		await expect(window).toHaveAttribute('aria-pressed', 'true');
		await expect(page.locator('[aria-live]').getByText(first)).toBeVisible();
		await window.click();
		await expect(page.getByText('Ahorn 12', { exact: true })).toBeVisible();

		const width = await page.evaluate(() => document.documentElement.scrollWidth);
		expect(width).toBe(390);
		expect(errors).toEqual([]);
	});
}

test('the home page leads to the example', async ({ page }) => {
	await page.goto('/?lang=nl');
	await page.getByRole('link', { name: 'Open het voorbeeld' }).click();
	await expect(page).toHaveURL(/\/demo$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ahorn 12');
});

test('the accent and theme of the example stay in the example', async ({ page }) => {
	await page.goto('/demo');
	await page.locator('label[data-swatch="pruim"]').click();
	await page.getByLabel('Thema').selectOption('dark');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await page.getByRole('link', { name: 'Over Closeknit' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-accent', 'groen');
	await expect(page.locator('html')).not.toHaveAttribute('data-theme');
});

test('the home page describes itself when shared', async ({ page, baseURL }) => {
	await page.goto('/?lang=nl');
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		`${baseURL}/og.png`
	);
});

test.describe('without JavaScript', () => {
	test.use({ javaScriptEnabled: false });
	test('the text behind the windows is listed', async ({ page }) => {
		await page.goto('/?lang=nl');
		await expect(page.locator('noscript li')).toHaveCount(9);
	});
});

test('an unknown address shows the error page in the language of the visitor', async ({ page }) => {
	for (const [lang, text] of [
		['nl', 'Deze pagina bestaat niet.'],
		['en', 'This page does not exist.']
	]) {
		const response = await page.goto(`/bestaat-niet?lang=${lang}`);
		expect(response?.status()).toBe(404);
		await expect(page.locator('html')).toHaveAttribute('lang', lang!);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(text!);
	}
});
