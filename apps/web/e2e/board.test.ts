// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Browser, type Page } from '@playwright/test';
import {
	createGroup,
	expectNoSideways,
	groupWithTwo,
	makeInvite,
	openLink,
	run,
	signIn
} from './people.ts';

/** A group with its owner (Olga) and one member (Noor), both on the notice board. */
async function boardWithTwo(browser: Browser, label: string): Promise<[Page, Page]> {
	const owner = await signIn(browser, `${label}-olga`);
	await createGroup(owner, `${label} ${run}`, false);
	const link = await makeInvite(owner);
	const member = await signIn(browser, `${label}-noor`, new URL(link).pathname);
	await member.getByLabel('Your name').fill('Noor');
	await member.getByLabel('House number').fill('12b');
	await member.getByRole('button', { name: 'Join' }).click();
	await expect(member.getByRole('heading', { name: /^You are in/ })).toBeVisible();
	const board = `http://${label}-${run}.pantoffel.localhost:4173/prikbord?lang=en`;
	await owner.goto(board);
	await member.goto(board);
	return [owner, member];
}

async function write(page: Page, title: string, body = '', floor?: string): Promise<void> {
	await page.getByText('Write a message').click();
	await page.getByLabel('Title').fill(title);
	await page.getByLabel('Message').fill(body);
	if (floor) await page.getByLabel('For', { exact: true }).selectOption(floor);
	await page.getByRole('button', { name: 'Post' }).click();
	await expect(page.getByRole('heading', { level: 2, name: title })).toBeVisible();
}

test('members write, reply and delete; the owner pins', async ({ browser }) => {
	const [owner, member] = await boardWithTwo(browser, 'bord');
	await expect(member.getByText('There is nothing on the notice board yet.')).toBeVisible();
	await write(member, 'Ladder te leen', 'Regel 1\nRegel 2', 'First floor');
	await expect(member.getByText('For First floor')).toBeVisible();

	// The floor filter keeps the language.
	await member.getByRole('link', { name: 'Ground floor' }).click();
	await expect(member.getByText('There is nothing for this floor.')).toBeVisible();

	await owner.reload();
	await owner.getByRole('link', { name: 'Ladder te leen', exact: true }).click();
	await expect(owner.getByText('Regel 1\nRegel 2')).toBeVisible();
	await expect(owner.getByText('no. 12b')).toBeVisible();
	await owner.getByLabel('Reply').fill('Graag, zaterdag?');
	await owner.getByRole('button', { name: 'Post' }).click();
	await expect(owner.locator('.comments li p.text', { hasText: 'Graag, zaterdag?' })).toBeVisible();
	await owner.getByRole('button', { name: 'Pin', exact: true }).click();
	await expect(owner.getByRole('button', { name: 'Unpin' })).toBeVisible();
	const address = owner.url();
	expect(address).toMatch(/\/prikbord\/[0-9a-f-]{36}/);

	// Pinned shows for every floor; a member cannot unpin or touch Olga's reply.
	await member.reload();
	await expect(member.getByText('Pinned')).toBeVisible();
	await member.getByRole('link', { name: /^1 reply/ }).click();
	await expect(member.getByText('Graag, zaterdag?')).toBeVisible();
	await expect(member.getByRole('button', { name: 'Unpin' })).toHaveCount(0);
	await expect(member.getByRole('button', { name: /^Delete the reply/ })).toHaveCount(0);

	await member.getByText('Delete message').click();
	await member.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(member.getByText('There is nothing on the notice board yet.')).toBeVisible();
	expect((await owner.goto(address))?.status()).toBe(404);
});

test('an urgent message says so, and three a day is the most', async ({ browser }) => {
	const [owner, member] = await boardWithTwo(browser, 'spoed');
	const urgent = async (title: string) => {
		await member.getByText('Write a message').click();
		await member.getByLabel('Title').fill(title);
		await member.getByLabel('Urgent: send an e-mail at once').check();
		await member.getByRole('button', { name: 'Post' }).click();
	};
	for (const title of ['Lekkage', 'Gaslucht', 'Lift vast']) {
		await urgent(title);
		await expect(member.getByRole('heading', { level: 2, name: title })).toBeVisible();
	}
	await urgent('Vierde');
	await expect(member.getByRole('alert')).toHaveText(/Too much was marked urgent today/);
	await expect(member.getByLabel('Title')).toHaveValue('Vierde');
	await member.getByLabel('Urgent: send an e-mail at once').uncheck();
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 2, name: 'Vierde' })).toBeVisible();

	await owner.reload();
	await expect(owner.getByText('Urgent', { exact: true })).toHaveCount(3);
	await owner.getByRole('link', { name: 'Lekkage', exact: true }).click();
	await owner.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	await expect(owner.getByText('Urgent', { exact: true })).toBeVisible();
});

test('a message is text, never markup, and an empty title is refused', async ({ browser }) => {
	const [, member] = await boardWithTwo(browser, 'tekst');
	await write(member, '<b>Vet</b>', '<img src=x onerror=alert(1)>');
	await expect(member.getByText('<img src=x onerror=alert(1)>')).toBeVisible();

	await member.getByText('Write a message').click();
	await member.getByLabel('Title').fill('   ');
	await member.getByLabel('Message').fill('Blijft staan');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('alert')).toHaveText(/Enter a title/);
	await expect(member.getByLabel('Message')).toHaveValue('Blijft staan');
});

test('a message can be edited by its author only, and says it was edited', async ({ browser }) => {
	test.setTimeout(60_000);
	const [owner, member] = await boardWithTwo(browser, 'bewerk');
	await write(member, 'Tikfout', 'Oude tekst', 'First floor');
	await member.getByRole('link', { name: 'Tikfout', exact: true }).click();
	await member.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);

	await owner.reload();
	await owner.getByRole('link', { name: 'Tikfout', exact: true }).click();
	await owner.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	await expect(owner.locator('summary', { hasText: 'Edit' })).toHaveCount(0);
	await owner.getByLabel('Reply').fill('Blijf staan');
	await owner.getByRole('button', { name: 'Post' }).click();
	await expect(owner.locator('.comments li p.text', { hasText: 'Blijf staan' })).toBeVisible();

	await member.reload();
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(1);
	await member.locator('summary', { hasText: 'Edit' }).click();
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	await member.getByLabel('Title').fill('Tikfout hersteld');
	await member.getByLabel('Message').fill('Nieuwe tekst');
	await member.getByRole('button', { name: 'Save' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Tikfout hersteld' })).toBeVisible();
	await expect(member.getByRole('article').getByText('Nieuwe tekst')).toBeVisible();
	await expect(member.getByText('Blijf staan')).toBeVisible();
	await expect(member.getByText('For First floor')).toBeVisible();
	await expect(member.getByText(/\bedited /i)).toBeVisible();

	await owner.reload();
	await expect(owner.getByRole('heading', { level: 1, name: 'Tikfout hersteld' })).toBeVisible();
	await expect(owner.getByText(/\bedited /i)).toBeVisible();
});

test('a reply can be edited by its author only, and says it was edited', async ({ browser }) => {
	test.setTimeout(60_000);
	const [owner, member] = await boardWithTwo(browser, 'bewerkreactie');
	await write(owner, 'Bericht', 'Tekst');
	await owner.getByRole('link', { name: 'Bericht', exact: true }).click();
	await owner.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);

	await member.reload();
	await member.getByRole('link', { name: 'Bericht', exact: true }).click();
	await member.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	await member.getByLabel('Reply').fill('Tikfout');
	await member.getByRole('button', { name: 'Post' }).click();
	const replyText = (page: Page) => page.locator('.comments li p.text');
	await expect(replyText(member)).toHaveText('Tikfout');

	// The owner of the message does not see Edit on somebody else's reply.
	await owner.reload();
	await expect(owner.locator('.comments li summary', { hasText: 'Edit' })).toHaveCount(0);
	await expect(replyText(owner)).toHaveText('Tikfout');

	await member.reload();
	await expect(member.locator('.comments li summary', { hasText: 'Edit' })).toHaveCount(1);
	await member.locator('.comments li summary', { hasText: 'Edit' }).click();
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	const form = member.locator('.comments li details').filter({ hasText: 'Edit' });
	await form.getByLabel('Edit reply').fill('Herstelde reactie');
	await form.getByRole('button', { name: 'Save' }).click();
	await expect(replyText(member)).toHaveText('Herstelde reactie');
	await expect(member.locator('.comments li p.text', { hasText: 'Tikfout' })).toHaveCount(0);
	await expect(member.locator('.comments li').getByText(/\bedited /i)).toBeVisible();

	await owner.reload();
	await expect(replyText(owner)).toHaveText('Herstelde reactie');
	await expect(owner.locator('.comments li').getByText(/\bedited /i)).toBeVisible();
});

test('an item in the lending corner can be edited by its owner only, and says it was edited', async ({
	browser
}) => {
	test.setTimeout(60_000);
	const [owner, member] = await groupWithTwo(browser, 'bewerkvoorwerp', '/uitleen');
	await member.getByText('Offer something').click();
	await member.getByLabel('What is it?').fill('Drill');
	await member.getByRole('radio', { name: 'Lend' }).check();
	await member.getByLabel('Description').fill('With a set of bits');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Drill' })).toBeVisible();

	// Another member, even the owner of the group, does not see Edit.
	await owner.reload();
	await owner.getByRole('link', { name: 'Drill' }).click();
	await owner.waitForURL(/\/uitleen\/[0-9a-f-]{36}/);
	await expect(owner.getByRole('heading', { level: 1, name: 'Drill' })).toBeVisible();
	await expect(owner.locator('summary', { hasText: 'Edit' })).toHaveCount(0);

	await member.reload();
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(1);
	await member.locator('summary', { hasText: 'Edit' }).click();
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	const form = member.locator('details').filter({ hasText: 'Edit' });
	await form.getByLabel('What is it?').fill('Drill set');
	await form.getByLabel('Description').fill('With a charger');
	await form.getByRole('button', { name: 'Save' }).click();
	const article = (page: Page) => page.getByRole('article');
	await expect(member.getByRole('heading', { level: 1, name: 'Drill set' })).toBeVisible();
	await expect(article(member).getByText('With a charger')).toBeVisible();
	await expect(article(member).getByText('To borrow')).toBeVisible();
	await expect(article(member).getByText('Available')).toBeVisible();
	await expect(member.getByText(/\bedited /i)).toBeVisible();

	await owner.reload();
	await expect(owner.getByRole('heading', { level: 1, name: 'Drill set' })).toBeVisible();
	await expect(article(owner).getByText('With a charger')).toBeVisible();
	await expect(article(owner).getByText('To borrow')).toBeVisible();
	await expect(article(owner).getByText('Available')).toBeVisible();
	await expect(owner.getByText(/\bedited /i)).toBeVisible();
});

test('a message stays inside its group', async ({ browser }) => {
	const [owner, member] = await boardWithTwo(browser, 'binnen');
	await write(owner, 'Alleen hier');
	await owner.getByRole('link', { name: 'Alleen hier', exact: true }).click();
	await owner.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	const { pathname } = new URL(owner.url());

	const other = await signIn(browser, 'binnen-ander');
	await createGroup(other, `Ernaast ${run}`, false);
	const response = await other.goto(
		`http://ernaast-${run}.pantoffel.localhost:4173${pathname}?lang=en`
	);
	expect(response?.status()).toBe(404);
	expect((await member.goto(owner.url()))?.status()).toBe(200);
});

test('members search the board, keep the search in filters, and only find their own floor', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'zoekbord', '/prikbord');
	await write(member, 'Ladder te leen', 'Regel 1 in de gang', 'First floor');
	await write(member, 'Kelderklus', 'Sleutel zoek', 'Ground floor');
	await write(owner, 'Fiets te leen', 'In de hal');

	const search = async (page: Page, q: string) => {
		await page.getByRole('searchbox', { name: 'Search' }).fill(q);
		await page.getByRole('button', { name: 'Search' }).click();
		await expect(page).toHaveURL((url) => url.searchParams.get('q') === q);
	};

	// The owner is on no floor: a message for the first floor stays out of the results.
	await search(owner, 'ladder');
	await expect(owner.getByRole('heading', { level: 2, name: 'Ladder te leen' })).toHaveCount(0);
	await expect(owner.getByText('Nothing found.')).toBeVisible();
	await search(owner, 'fiets');
	await expect(owner.getByRole('heading', { level: 2, name: 'Fiets te leen' })).toBeVisible();
	await expect(owner.getByRole('searchbox', { name: 'Search' })).toHaveValue('fiets');

	// Noor is on the first floor and finds a message by its text, and in that floor.
	await search(member, 'regel 1');
	await expect(member.getByRole('heading', { level: 2, name: 'Ladder te leen' })).toBeVisible();
	await member.getByRole('link', { name: 'First floor' }).click();
	await expect(member).toHaveURL((url) => url.searchParams.get('q') === 'regel 1');
	await expect(member).toHaveURL((url) => url.searchParams.has('floor'));
	await expect(member.getByRole('heading', { level: 2, name: 'Ladder te leen' })).toBeVisible();
	await search(member, 'kelder');
	await expect(member.getByRole('heading', { level: 2, name: 'Kelderklus' })).toHaveCount(0);
	await expect(member.getByText('Nothing found.')).toBeVisible();
});

test.describe('searching without JavaScript on a phone', () => {
	test.use({ javaScriptEnabled: false });
	test('works on the board and in the lending corner', async ({ browser }) => {
		const page = await (
			await browser.newContext({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } })
		).newPage();
		await openLink(page, 'geenjs');
		await createGroup(page, `Zonder JS ${run}`, false);
		const group = new URL(page.url()).origin;

		await page.goto(`${group}/prikbord?lang=en`);
		await write(page, 'Fiets te leen', 'In de hal');
		await page.getByRole('searchbox', { name: 'Search' }).fill('fiets');
		await page.getByRole('button', { name: 'Search' }).click();
		await expect(page).toHaveURL(/q=fiets/);
		await expect(page.getByRole('heading', { level: 2, name: 'Fiets te leen' })).toBeVisible();
		await expectNoSideways(page);

		await page.goto(`${group}/uitleen?lang=en`);
		await page.getByText('Offer something').click();
		await page.getByLabel('What is it?').fill('Drill');
		await page.getByRole('radio', { name: 'Lend' }).check();
		await page.getByLabel('Description').fill('With a set of bits');
		await page.getByRole('button', { name: 'Post' }).click();
		await expect(page.getByRole('heading', { level: 1, name: 'Drill' })).toBeVisible();
		await page.getByRole('link', { name: 'Back to the lending corner' }).click();
		await page.getByRole('searchbox', { name: 'Search' }).fill('bits');
		await page.getByRole('button', { name: 'Search' }).click();
		await expect(page).toHaveURL(/q=bits/);
		await expect(page.getByRole('link', { name: 'Drill' })).toBeVisible();
		await expectNoSideways(page);
	});
});
