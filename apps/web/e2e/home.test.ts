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

test('the home page leads to the example in its own language', async ({ page }) => {
	for (const [lang, link] of [
		['nl', 'Open het voorbeeld'],
		['en', 'Open the example']
	] as const) {
		await page.goto(`/?lang=${lang}`);
		await page.getByRole('link', { name: link }).click();
		await expect(page).toHaveURL(new RegExp(`/demo\\?lang=${lang}$`));
		await expect(page.locator('html')).toHaveAttribute('lang', lang);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Ahorn 12');
	}
});

test('the accent and theme of the example stay in the example', async ({ page }) => {
	await page.goto('/demo?lang=nl');
	await page.locator('label[data-swatch="pruim"]').click();
	await page.getByLabel('Thema').selectOption('dark');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
	await page.getByRole('link', { name: 'Over Closeknit' }).click();
	await expect(page.locator('html')).toHaveAttribute('data-accent', 'groen');
	await expect(page.locator('html')).not.toHaveAttribute('data-theme');
});

test('every page describes itself when shared, in the language of the visitor', async ({
	page,
	baseURL
}) => {
	for (const [path, lang, description] of [
		[
			'/?lang=nl',
			'nl',
			'Een besloten, open-source ontmoetingsplek voor je gebouw, gehost in Europa.'
		],
		[
			'/?lang=en',
			'en',
			'A private, open-source meeting place for your building, hosted in Europe.'
		],
		[
			'/privacy?lang=nl',
			'nl',
			'Een besloten, open-source ontmoetingsplek voor je gebouw, gehost in Europa.'
		],
		[
			'/contact?lang=en',
			'en',
			'A private, open-source meeting place for your building, hosted in Europe.'
		]
	] as const) {
		await page.goto(path);
		await expect(page.locator('html')).toHaveAttribute('lang', lang);
		await expect(page.locator('meta[name="description"]')).toHaveCount(1);
		await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
		await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Closeknit');
		await expect(page.locator('meta[property="og:description"]')).toHaveCount(1);
		await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
			'content',
			description
		);
		await expect(page.locator('meta[property="og:type"]')).toHaveCount(1);
		await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
		await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
		await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
			'content',
			`${baseURL}/og.png`
		);
		await expect(page.locator('meta[property="og:image:width"]')).toHaveCount(1);
		await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute(
			'content',
			'1200'
		);
		await expect(page.locator('meta[property="og:image:height"]')).toHaveCount(1);
		await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute(
			'content',
			'630'
		);
		await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
		await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
			'content',
			'summary_large_image'
		);
	}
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
