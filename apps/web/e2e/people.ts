// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** People and groups for the end-to-end tests. */

import { expect, type Browser, type Page } from '@playwright/test';
import { createDb, createLoginToken } from '@closeknit/db';

/** Keeps the names and addresses of one run apart from the next. */
export const run = Date.now();
export const site = 'http://closeknit.localhost:4173';

/** A browser of their own for one person, signed in through a link. */
export async function signIn(browser: Browser, who: string, next = ''): Promise<Page> {
	const context = await browser.newContext();
	const page = await context.newPage();
	await openLink(page, who, next);
	return page;
}

export async function openLink(page: Page, who: string, next = ''): Promise<void> {
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL is not set');
	const database = createDb(url, { max: 1 });
	const { token } = await createLoginToken(database.db, `${who}-${run}@example.eu`);
	await database.close();
	const query = next ? `&next=${encodeURIComponent(next)}` : '';
	await page.goto(`${site}/inloggen/link?token=${token}&lang=en${query}`);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await page.waitForURL((url) => url.pathname !== '/inloggen/link');
}

export async function createGroup(page: Page, name: string, approve: boolean): Promise<void> {
	await page.goto(`${site}/groepen/nieuw?lang=en`);
	await page.getByLabel('Name of the group').fill(name);
	await page.getByLabel('Floors').fill('Ground floor\nFirst floor');
	await page.getByLabel('Approve new members first').setChecked(approve);
	await page.getByLabel('Your name').fill('Olga');
	await page.getByRole('button', { name: 'Create group' }).click();
	await page.getByRole('link', { name }).click();
	await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
}

export async function makeInvite(page: Page): Promise<string> {
	await page.getByRole('link', { name: 'Invite', exact: true }).click();
	await page.getByRole('button', { name: 'Make a link and QR code' }).click();
	await expect(page.getByRole('img', { name: 'QR code with the invitation link' })).toBeVisible();
	return page.getByLabel('Link', { exact: true }).inputValue();
}

/** A group with its owner (Olga) and a member on the first floor (Noor), both on its `path`. */
export async function groupWithTwo(
	browser: Browser,
	label: string,
	path: string
): Promise<[Page, Page]> {
	const owner = await signIn(browser, `${label}-olga`);
	await createGroup(owner, `${label} ${run}`, false);
	const link = await makeInvite(owner);
	const member = await signIn(browser, `${label}-noor`, new URL(link).pathname);
	await member.getByLabel('Your name').fill('Noor');
	await member.getByLabel('Your floor').selectOption('First floor');
	await member.getByRole('button', { name: 'Join' }).click();
	await expect(member.getByRole('heading', { name: /^You are in/ })).toBeVisible();
	const address = `http://${label}-${run}.closeknit.localhost:4173${path}?lang=en`;
	await owner.goto(address);
	await member.goto(address);
	return [owner, member];
}

/** Nothing on the page is wider than a phone. */
export async function expectNoSideways(page: Page): Promise<void> {
	await page.setViewportSize({ width: 390, height: 844 });
	const extra = await page.evaluate(
		() => document.documentElement.scrollWidth - document.documentElement.clientWidth
	);
	expect(extra).toBeLessThanOrEqual(0);
}
