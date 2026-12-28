// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { expectNoSideways, groupWithTwo } from './people.ts';

test('a member offers something, another asks, and the owner of it decides', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'uitleen', '/uitleen');
	await expect(member.getByText('There is nothing in the lending corner.')).toBeVisible();
	await member.getByText('Offer something').click();
	await member.getByLabel('What is it?').fill('Drill');
	await member.getByRole('radio', { name: 'Lend' }).check();
	await member.getByLabel('Description').fill('With a set of bits');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Drill' })).toBeVisible();
	await expect(member.getByText('No requests yet.')).toBeVisible();

	await owner.reload();
	await expectNoSideways(owner);
	await owner.getByRole('link', { name: 'To give away' }).click();
	await expect(owner.getByText('There is nothing in the lending corner.')).toBeVisible();
	await owner.getByRole('link', { name: 'To borrow' }).click();
	await owner.getByRole('link', { name: 'Drill' }).click();
	await expect(owner.getByLabel('Status')).toHaveCount(0);
	await owner.getByLabel('Message').fill('Saturday?');
	await owner.getByRole('button', { name: 'Send request' }).click();
	await expect(owner.getByText('You asked for this.')).toBeVisible();

	await member.reload();
	await expect(member.getByText('Saturday?')).toBeVisible();
	await expect(member.getByText('Olga')).toBeVisible();
	await expectNoSideways(member);
	await member.getByLabel('Status').selectOption('Gone');
	await member.getByRole('button', { name: 'Save' }).click();
	await expect(member.getByText('Gone', { exact: true }).first()).toBeVisible();
	// Whoever asked can still open it and withdraw; it is off the list.
	expect((await owner.reload())?.status()).toBe(200);
	const thing = owner.url();
	await owner.getByRole('link', { name: 'Back to the lending corner' }).click();
	await expect(owner.getByText('There is nothing in the lending corner.')).toBeVisible();
	await owner.goto(thing);

	await member.goto(member.url().replace('lang=en', 'lang=nl'));
	await member.getByLabel('Status').selectOption('Beschikbaar');
	await member.getByRole('button', { name: 'Opslaan' }).click();
	await expect(member.getByRole('heading', { name: 'Aanvragen' })).toBeVisible();
	await owner.reload();
	await owner.getByRole('button', { name: 'Withdraw request' }).click();
	await expect(owner.getByRole('button', { name: 'Send request' })).toBeVisible();
	// The maker deletes their own item without reasons.
	await member.goto(thing);
	await member.getByText('Delete item').click();
	await member.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(member.getByText('There is nothing in the lending corner.')).toBeVisible();
	expect((await owner.goto(thing))?.status()).toBe(404);
});

test('members search the lending corner by name and description, and keep the filter', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'zoekuitleen', '/uitleen');
	await member.getByText('Offer something').click();
	await member.getByLabel('What is it?').fill('Drill');
	await member.getByRole('radio', { name: 'Lend' }).check();
	await member.getByLabel('Description').fill('With a set of bits');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Drill' })).toBeVisible();
	await member.getByRole('link', { name: 'Back to the lending corner' }).click();

	await owner.getByText('Offer something').click();
	await owner.getByLabel('What is it?').fill('Ladder');
	await owner.getByRole('radio', { name: 'Give away' }).check();
	await owner.getByRole('button', { name: 'Post' }).click();
	await expect(owner.getByRole('heading', { level: 1, name: 'Ladder' })).toBeVisible();
	await owner.getByRole('link', { name: 'Back to the lending corner' }).click();

	const search = async (page: typeof owner, q: string) => {
		await page.getByRole('searchbox', { name: 'Search' }).fill(q);
		await page.getByRole('button', { name: 'Search' }).click();
		await expect(page).toHaveURL(new RegExp(`[?&]q=${encodeURIComponent(q)}`));
	};

	// The description is searched too, and the name in every case.
	await search(owner, 'BITS');
	await expect(owner.getByRole('link', { name: 'Drill' })).toBeVisible();
	await expect(owner.getByRole('link', { name: 'Ladder' })).toHaveCount(0);
	await search(member, 'drill');
	await expect(member.getByRole('link', { name: 'Drill' })).toBeVisible();
	await search(member, 'niets');
	await expect(member.getByText('Nothing found.')).toBeVisible();

	// A filter keeps the search text.
	await search(member, 'drill');
	await member.getByRole('link', { name: 'To borrow' }).click();
	await expect(member).toHaveURL(/[?&]q=drill/);
	await expect(member).toHaveURL(/[?&]kind=lend/);
	await expect(member.getByRole('link', { name: 'Drill' })).toBeVisible();
	await expectNoSideways(member);
});
