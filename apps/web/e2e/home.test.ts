// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { expectNoSideways, groupWithTwo } from './people.ts';

/** The value of a `datetime-local` field some days from now. */
const inDays = (days: number, time: string) =>
	`${new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)}T${time}`;

test('the start page of a group shows what is going on, except another floor', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'start', '/');
	const group = new URL(member.url()).origin;

	// Empty blocks name what is missing; each has a link to its page.
	await expect(member.getByText('No activities planned.')).toBeVisible();
	await expect(member.getByText('There is nothing on the notice board yet.')).toBeVisible();
	await expect(member.getByText('There are no open polls.')).toBeVisible();
	const seeAll = member.getByRole('link', { name: 'See all' });
	await expect(seeAll).toHaveCount(3);
	expect(await seeAll.evaluateAll((links) => links.map((a) => a.getAttribute('href')))).toEqual([
		'/agenda?lang=en',
		'/prikbord?lang=en',
		'/peilingen?lang=en'
	]);

	await member.goto(`${group}/agenda?lang=en`);
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Hofbarbecue');
	await member.getByLabel('Start', { exact: true }).fill(inDays(3, '19:00'));
	await member.getByLabel('Place').fill('Binnenplein');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Hofbarbecue' })).toBeVisible();

	await member.goto(`${group}/prikbord?lang=en`);
	for (const [title, floor] of [
		['Fiets te leen', null],
		['Eerste verdieping', 'First floor']
	] as const) {
		await member.getByText('Write a message').click();
		await member.getByLabel('Title').fill(title);
		await member.getByLabel('Message').fill('Tekst die niet op de startpagina hoort.');
		if (floor) await member.getByLabel('For', { exact: true }).selectOption(floor);
		await member.getByRole('button', { name: 'Post' }).click();
		await expect(member.getByRole('heading', { level: 2, name: title })).toBeVisible();
	}

	// The owner is not on the first floor; this message is for the ground floor.
	await owner.goto(`${group}/prikbord?lang=en`);
	await owner.getByText('Write a message').click();
	await owner.getByLabel('Title').fill('Kelderklus');
	await owner.getByLabel('For', { exact: true }).selectOption('Ground floor');
	await owner.getByRole('button', { name: 'Post' }).click();
	await expect(owner.getByRole('heading', { level: 2, name: 'Kelderklus' })).toBeVisible();

	await member.goto(`${group}/peilingen?lang=en`);
	await member.getByText('Make a poll').click();
	await member.getByLabel('Question').fill('Welke dag?');
	await member.getByLabel('Answers').fill('Vrijdag\nZaterdag');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { name: 'Welke dag?' })).toBeVisible();

	await member.goto(`${group}/?lang=en`);
	await expect(member.getByRole('heading', { name: 'Activities' })).toBeVisible();
	await expect(member.getByRole('heading', { name: 'Notice board' })).toBeVisible();
	await expect(member.getByRole('heading', { name: 'Polls' })).toBeVisible();
	await expect(member.getByRole('link', { name: 'Hofbarbecue' })).toBeVisible();
	await expect(member.getByText(/Binnenplein/)).toBeVisible();
	await expect(member.getByRole('link', { name: 'Fiets te leen' })).toBeVisible();
	// On the first floor, one's own floor's message is there, another floor's is not.
	await expect(member.getByRole('link', { name: 'Eerste verdieping' })).toBeVisible();
	await expect(member.getByText('Kelderklus')).toHaveCount(0);
	await expect(member.getByRole('link', { name: 'Welke dag?' })).toBeVisible();
	await expect(member.getByText('Tekst die niet op de startpagina hoort.')).toHaveCount(0);
	await expectNoSideways(member);

	// The owner is on no floor and sees only what is for the whole group.
	await owner.goto(`${group}/?lang=en`);
	await expect(owner.getByRole('link', { name: 'Hofbarbecue' })).toBeVisible();
	await expect(owner.getByRole('link', { name: 'Fiets te leen' })).toBeVisible();
	await expect(owner.getByRole('link', { name: 'Welke dag?' })).toBeVisible();
	await expect(owner.getByText('Eerste verdieping')).toHaveCount(0);
	await expect(owner.getByText('Kelderklus')).toHaveCount(0);
	await expectNoSideways(owner);
});

for (const [lang, title, first] of [
	['nl', 'Wat er werkt', 'Ladder te leen, 3 meter'],
	['en', 'What works', 'Ladder to borrow, 3 metres'],
	['fr', 'Ce qui fonctionne', 'Échelle à prêter, 3 mètres'],
	['es', 'Lo que funciona', 'Escalera para prestar, 3 metros'],
	['it', 'Cosa funziona', 'Scaletta da prestare, 3 metri']
] as const) {
	test(`the home page in ${lang}: a window shows what is behind it`, async ({ page }) => {
		const errors: string[] = [];
		page.on('console', (m) => {
			if (m.type() === 'error') errors.push(m.text());
		});
		await page.setViewportSize({ width: 390, height: 664 });
		await page.goto(`/?lang=${lang}`);
		await expect(page.locator('html')).toHaveAttribute('lang', lang);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText('Pantoffel');
		await expect(page.getByRole('heading', { name: title })).toBeAttached();

		const house = page.getByRole('group');
		await expect(house.getByRole('button')).toHaveCount(9);
		const window = house.getByRole('button', { name: `p: ${first}` });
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

test('a member chooses per group whether urgent messages also come by e-mail', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'dringend', '/');
	const toggle = member.getByRole('checkbox', { name: 'E-mail for urgent messages' });
	const form = member.locator('form').filter({ has: toggle });
	const save = form.getByRole('button', { name: 'Save' });
	await expect(toggle).toBeChecked();
	await expect(
		member.getByText(
			'You then miss a leak report by e-mail; the message is still on the notice board.'
		)
	).toBeVisible();

	await toggle.uncheck();
	await save.click();
	await expect(toggle).not.toBeChecked();
	await member.reload();
	await expect(toggle).not.toBeChecked();

	// The setting is for this member alone, in this group.
	await owner.reload();
	await expect(owner.getByRole('checkbox', { name: 'E-mail for urgent messages' })).toBeChecked();

	await toggle.check();
	await save.click();
	await expect(toggle).toBeChecked();
	await member.reload();
	await expect(toggle).toBeChecked();
});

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
	await page.getByRole('link', { name: 'Over Pantoffel' }).click();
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
		await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Pantoffel');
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
