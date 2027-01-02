// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** WCAG 2.1 A and AA as far as axe can tell, light and dark, on the screen of a phone. */

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createGroup, makeInvite, run, signIn, site } from './people.ts';

const phone = { width: 390, height: 844 };

// Each test loads many pages twice and runs axe on all of them.
test.describe.configure({ timeout: 360_000 });

/** Opens each address in both themes; problems are collected, so one run names them all. */
async function check(page: Page, addresses: string[]): Promise<void> {
	await page.setViewportSize(phone);
	for (const colorScheme of ['light', 'dark'] as const) {
		await page.emulateMedia({ colorScheme });
		for (const address of addresses) {
			const where = `${address} (${colorScheme})`;
			await page.goto(address);
			await expect(page.getByRole('heading', { level: 1 }), where).toBeAttached();
			await page.evaluate(() => document.fonts.ready);
			const { violations } = await new AxeBuilder({ page })
				.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
				.analyze();
			expect
				.soft(
					violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`),
					where
				)
				.toEqual([]);
			expect
				.soft(await page.evaluate(() => document.documentElement.scrollWidth), where)
				.toBeLessThanOrEqual(phone.width);
		}
	}
}

const demoPages = [
	'/demo',
	'/demo/prikbord',
	'/demo/chat',
	'/demo/chat/3e',
	'/demo/agenda',
	'/demo/uitleen',
	'/demo/inloggen'
];

test('the pages anyone can open', async ({ page }) => {
	await check(page, [
		'/?lang=nl',
		'/?lang=en',
		...demoPages.flatMap((path) => [`${path}?lang=nl`, `${path}?lang=en`]),
		'/inloggen?lang=nl',
		'/impressum?lang=nl',
		'/contact?lang=nl',
		'/melden?lang=nl',
		'/privacy?lang=nl',
		'/voorwaarden?lang=nl',
		'/bestaat-niet?lang=nl'
	]);
});

test('the pages anyone can open, in German', async ({ page }) => {
	await check(
		page,
		[
			'/',
			...demoPages,
			'/inloggen',
			'/impressum',
			'/contact',
			'/melden',
			'/privacy',
			'/voorwaarden'
		].map((path) => `${path}?lang=de`)
	);
});

test('the pages anyone can open, in French', async ({ page }) => {
	await check(
		page,
		[
			'/',
			...demoPages,
			'/inloggen',
			'/impressum',
			'/contact',
			'/melden',
			'/privacy',
			'/voorwaarden'
		].map((path) => `${path}?lang=fr`)
	);
});

test('the pages anyone can open, in Spanish', async ({ page }) => {
	await check(
		page,
		[
			'/',
			...demoPages,
			'/inloggen',
			'/impressum',
			'/contact',
			'/melden',
			'/privacy',
			'/voorwaarden'
		].map((path) => `${path}?lang=es`)
	);
});

test('the pages anyone can open, in Italian', async ({ page }) => {
	await check(
		page,
		[
			'/',
			...demoPages,
			'/inloggen',
			'/impressum',
			'/contact',
			'/melden',
			'/privacy',
			'/voorwaarden'
		].map((path) => `${path}?lang=it`)
	);
});

test('the pages of someone signed in and of their group', async ({ browser }) => {
	const page = await signIn(browser, 'toegankelijk');
	const name = `Toegang ${run}`;
	const group = `http://toegang-${run}.pantoffel.localhost:4173`;
	await createGroup(page, name, false);
	await makeInvite(page);

	await page.goto(`${group}/prikbord?lang=en`);
	await page.getByText('Write a message').click();
	await page.getByLabel('Title').fill('Ladder te leen');
	await page.getByRole('button', { name: 'Post' }).click();
	await page.getByRole('link', { name: 'Ladder te leen', exact: true }).click();
	await page.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	const message = page.url();

	await check(page, [
		`${site}/inloggen?lang=en`,
		`${site}/groepen?lang=en`,
		`${site}/groepen/nieuw?lang=en`,
		`${group}/?lang=en`,
		`${group}/prikbord?lang=en`,
		message,
		`${group}/chat?lang=en`,
		`${group}/leden?lang=en`,
		`${group}/uitnodigen?lang=en`,
		`${group}/meldingen?lang=en`,
		`${group}/gebouw?lang=en`,
		// German words are longer; the frame of a group has to hold them.
		`${site}/inloggen?lang=de`,
		`${site}/groepen/nieuw?lang=de`,
		`${group}/?lang=de`,
		`${group}/prikbord?lang=de`,
		message.replace('lang=en', 'lang=de'),
		`${group}/leden?lang=de`,
		`${group}/uitnodigen?lang=de`,
		`${group}/meldingen?lang=de`,
		`${group}/gebouw?lang=de`
	]);
});

test('the calendar, polls and lending corner of a group', async ({ browser }) => {
	const page = await signIn(browser, 'toegankelijk-samen');
	const group = `http://samen-${run}.pantoffel.localhost:4173`;
	await createGroup(page, `Samen ${run}`, false);

	const start = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
	await page.goto(`${group}/agenda?lang=en`);
	await page.getByText('Add an activity').click();
	await page.getByLabel('Title').fill('Rooftop drinks');
	await page.getByLabel('Start').fill(`${start}T19:00`);
	await page.getByRole('button', { name: 'Post' }).click();
	await page.getByRole('button', { name: 'I’m coming' }).click();
	await expect(page.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	const activity = page.url();

	await page.goto(`${group}/peilingen?lang=en`);
	for (const question of ['Which day?', 'Which colour?']) {
		await page.getByText('Make a poll').click();
		await page.getByLabel('Question').fill(question);
		await page.getByLabel('Answers').fill('One\nTwo');
		await page.getByRole('button', { name: 'Post' }).click();
		await expect(page.getByRole('heading', { name: question })).toBeVisible();
	}
	await page.getByRole('radio', { name: 'One' }).first().check();
	await page.getByRole('button', { name: 'Vote' }).first().click();
	await expect(page.getByText('1 person voted')).toBeVisible();

	await page.goto(`${group}/uitleen?lang=en`);
	await page.getByText('Offer something').click();
	await page.getByLabel('What is it?').fill('Drill');
	await page.getByRole('radio', { name: 'Lend' }).check();
	await page.getByRole('button', { name: 'Post' }).click();
	await page.waitForURL(/\/uitleen\/[0-9a-f-]{36}/);
	const thing = page.url();

	await check(page, [
		`${group}/agenda?lang=en`,
		activity,
		`${group}/peilingen?lang=en`,
		`${group}/uitleen?lang=en`,
		thing,
		`${group}/agenda?lang=de`,
		activity.replace('lang=en', 'lang=de'),
		`${group}/peilingen?lang=de`,
		thing.replace('lang=en', 'lang=de')
	]);
});
