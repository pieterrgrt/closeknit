// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { expectNoSideways, groupWithTwo } from './people.ts';

/** The value of a `datetime-local` field some days from now. */
const inDays = (days: number, time: string) =>
	`${new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)}T${time}`;

test('members post activities, sign up and withdraw; the maker calls it off', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'agenda', '/agenda');
	await expect(member.getByText('There is nothing in the calendar.')).toBeVisible();
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Rooftop drinks');
	await member.getByLabel('Start').fill(inDays(3, '19:00'));
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(3, '18:00'));
	await member.getByLabel('Place').fill('Roof');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('alert')).toHaveText('The end must be after the start.');
	await expect(member.getByLabel('Title')).toHaveValue('Rooftop drinks');
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(3, '21:00'));
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Rooftop drinks' })).toBeVisible();
	await expect(member.getByText(/19:00\s*[–-]\s*21:00/)).toBeVisible();
	await expectNoSideways(member);

	await owner.reload();
	await expect(owner.getByText('Nobody has signed up yet')).toBeVisible();
	await expectNoSideways(owner);
	await owner.getByRole('link', { name: 'Rooftop drinks' }).click();
	await owner.getByRole('button', { name: 'Maybe' }).click();
	await expect(owner.getByRole('button', { name: 'Maybe' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await owner.getByRole('button', { name: 'I’m coming' }).click();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	await member.reload();
	await expect(member.getByRole('listitem').filter({ hasText: 'Olga' })).toBeVisible();
	await owner.getByRole('button', { name: 'Withdraw' }).click();
	await expect(owner.getByRole('heading', { name: /^Who is coming/ })).toHaveCount(0);

	await member.locator('summary', { hasText: 'Cancel it' }).click();
	await member.getByRole('button', { name: 'Cancel it' }).click();
	await expect(member.getByText('Cancelled', { exact: true })).toBeVisible();
	await owner.reload();
	await expect(owner.getByRole('button', { name: 'I’m coming' })).toHaveCount(0);
	await owner.getByText('Delete activity').click();
	await owner.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(owner.getByText('There is nothing in the calendar.')).toBeVisible();
	expect((await member.reload())?.status()).toBe(404);
});

test('an activity can be edited by its maker only, keeps answers and says it was edited', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'bewerk', '/agenda');
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Dakborrel');
	await member.getByLabel('Start').fill(inDays(3, '19:00'));
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(3, '21:00'));
	await member.getByLabel('Place').fill('Dak');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Dakborrel' })).toBeVisible();
	const address = member.url();

	await owner.reload();
	await owner.getByRole('link', { name: 'Dakborrel' }).click();
	await owner.waitForURL(/\/agenda\/[0-9a-f-]{36}/);
	await expect(owner.locator('summary', { hasText: 'Edit' })).toHaveCount(0);
	await owner.getByRole('button', { name: 'I’m coming' }).click();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();

	await member.goto(address);
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(1);
	await member.locator('summary', { hasText: 'Edit' }).click();
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	await member.getByLabel('Title').fill('Dakborrel met muziek');
	await member.getByLabel('Start').fill(inDays(4, '18:30'));
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(4, '21:00'));
	await member.getByLabel('Place').fill('Dakterras');
	await member.getByRole('button', { name: 'Save' }).click();
	await expect(
		member.getByRole('heading', { level: 1, name: 'Dakborrel met muziek' })
	).toBeVisible();
	await expect(member.getByText('Dakterras')).toBeVisible();
	await expect(member.getByText(/18:30/)).toBeVisible();
	await expect(member.getByText(/\bedited /i)).toBeVisible();
	await expect(member.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();

	await owner.reload();
	await expect(
		owner.getByRole('heading', { level: 1, name: 'Dakborrel met muziek' })
	).toBeVisible();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	await expect(owner.getByRole('button', { name: 'I’m coming' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);

	await member.locator('summary', { hasText: 'Cancel it' }).click();
	await member.getByRole('button', { name: 'Cancel it' }).click();
	await expect(member.getByText('Cancelled', { exact: true })).toBeVisible();
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(0);
});

test('an activity for a floor stays on that floor, in Dutch too', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'gang', '/agenda');
	await member.goto(member.url().replace('lang=en', 'lang=nl'));
	await member.getByText('Activiteit toevoegen').click();
	await member.getByLabel('Titel').fill('Gang schilderen');
	await member.getByLabel('Begin').fill(inDays(5, '10:00'));
	await member.getByLabel('Voor', { exact: true }).selectOption('First floor');
	await member.getByRole('button', { name: 'Plaatsen' }).click();
	await expect(member.getByRole('button', { name: 'Ik kom' })).toBeVisible();
	const address = member.url();
	await member.getByRole('link', { name: 'Terug naar de agenda' }).click();
	await member.getByRole('link', { name: 'First floor' }).click();
	await expect(member.getByRole('link', { name: 'Gang schilderen' })).toBeVisible();

	await owner.reload();
	await expect(owner.getByText('There is nothing in the calendar.')).toBeVisible();
	expect((await owner.goto(address))?.status()).toBe(404);
});
