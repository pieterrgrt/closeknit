// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Browser, type Page } from '@playwright/test';
import { createGroup, expectNoSideways, makeInvite, run, signIn } from './people.ts';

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
	const board = `http://${label}-${run}.closeknit.localhost:4173/prikbord?lang=en`;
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
	await expect(owner.getByText('Graag, zaterdag?')).toBeVisible();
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
	await expect(owner.getByText('Blijf staan')).toBeVisible();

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

test('a message stays inside its group', async ({ browser }) => {
	const [owner, member] = await boardWithTwo(browser, 'binnen');
	await write(owner, 'Alleen hier');
	await owner.getByRole('link', { name: 'Alleen hier', exact: true }).click();
	await owner.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	const { pathname } = new URL(owner.url());

	const other = await signIn(browser, 'binnen-ander');
	await createGroup(other, `Ernaast ${run}`, false);
	const response = await other.goto(
		`http://ernaast-${run}.closeknit.localhost:4173${pathname}?lang=en`
	);
	expect(response?.status()).toBe(404);
	expect((await member.goto(owner.url()))?.status()).toBe(200);
});
