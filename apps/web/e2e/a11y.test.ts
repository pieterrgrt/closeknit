// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** WCAG 2.1 A and AA as far as axe can tell, light and dark, on the screen of a phone. */

import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { createGroup, makeInvite, run, signIn, site } from './people.ts';

const phone = { width: 390, height: 844 };

// Each test loads many pages twice and runs axe on all of them.
test.describe.configure({ timeout: 240_000 });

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

test('the pages anyone can open', async ({ page }) => {
	await check(page, [
		'/?lang=nl',
		'/?lang=en',
		'/demo',
		'/demo/prikbord',
		'/demo/chat',
		'/demo/chat/3e',
		'/demo/agenda',
		'/demo/uitleen',
		'/demo/inloggen',
		'/inloggen?lang=nl',
		'/impressum?lang=nl',
		'/privacy?lang=nl',
		'/bestaat-niet?lang=nl'
	]);
});

test('the pages of someone signed in and of their group', async ({ browser }) => {
	const page = await signIn(browser, 'toegankelijk');
	const name = `Toegang ${run}`;
	const group = `http://toegang-${run}.closeknit.localhost:4173`;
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
		`${group}/meldingen?lang=en`
	]);
});
