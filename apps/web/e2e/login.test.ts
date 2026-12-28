// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { createDb, createLoginToken, type Database } from '@closeknit/db';

// Each run uses fresh addresses, so the rate limits of earlier runs do not matter.
const run = Date.now();
let database: Database;

test.beforeAll(() => {
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL is not set');
	database = createDb(url);
});

test.afterAll(async () => {
	await database.close();
});

test('asking for a link shows where to look, in the language asked for', async ({ page }) => {
	await page.goto('/inloggen?lang=nl');
	await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
	await page.getByLabel('E-mailadres').fill(`vraag-${run}@example.eu`);
	await page.getByRole('button', { name: 'Stuur me een inloglink' }).click();
	await expect(page.getByRole('heading', { name: 'Kijk in je mail' })).toBeVisible();

	await page.goto('/inloggen?lang=en');
	await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();

	await page.getByRole('link', { name: 'DE', exact: true }).click();
	await expect(page.locator('html')).toHaveAttribute('lang', 'de');
	await page.getByLabel('E-Mail-Adresse').fill(`frage-${run}@example.eu`);
	await page.getByRole('button', { name: 'Login-Link schicken' }).click();
	await expect(page.getByRole('heading', { name: 'Schau in dein Postfach' })).toBeVisible();
});

test('a fourth link for one address within a quarter of an hour is refused', async ({ page }) => {
	const email = `veel-${run}@example.eu`;
	for (let i = 0; i < 3; i++) {
		await page.goto('/inloggen?lang=en');
		await page.getByLabel('E-mail address').fill(email);
		await page.getByRole('button', { name: 'Send me a sign-in link' }).click();
		await expect(page.getByRole('heading', { name: 'Check your e-mail' })).toBeVisible();
	}
	await page.goto('/inloggen?lang=en');
	await page.getByLabel('E-mail address').fill(email);
	await page.getByRole('button', { name: 'Send me a sign-in link' }).click();
	await expect(page.getByRole('alert')).toHaveText(/Too many requests/);
});

test('a link signs in once, with an HttpOnly cookie, and signing out ends the session', async ({
	page,
	context
}) => {
	const email = `link-${run}@example.eu`;
	const { token } = await createLoginToken(database.db, email);
	const link = `/inloggen/link?token=${token}&lang=en`;

	// Opening the link alone does not sign in (mail scanners open links too).
	await page.goto(link);
	expect(await context.cookies()).toEqual([]);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('heading', { name: 'You are signed in' })).toBeVisible();
	await expect(page.getByText(email)).toBeVisible();

	const [cookie] = await context.cookies();
	expect(cookie?.name).toBe('closeknit_session');
	expect(cookie?.httpOnly).toBe(true);
	expect(cookie?.sameSite).toBe('Lax');
	expect(cookie?.value).not.toBe(token);

	await page.getByRole('button', { name: 'Sign out', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
	expect(await context.cookies()).toEqual([]);

	// The same link does not work a second time.
	await page.goto(link);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('alert')).toHaveText(/expired or was already used/);
});

test('signing out is not possible with a plain link', async ({ request }) => {
	const response = await request.get('/uitloggen', { maxRedirects: 0 });
	expect(response.status()).toBe(303);
	expect(response.headers()['location']).toBe('/inloggen');
});

test('asking for a link keeps the page to return to', async ({ page }) => {
	await page.goto('/inloggen?next=/groepen&lang=en');
	await expect(page.locator('form[method="POST" i]')).toHaveAttribute('action', /next=%2Fgroepen/);
});
