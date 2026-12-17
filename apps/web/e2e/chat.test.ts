// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Page } from '@playwright/test';
import { createGroup, makeInvite, run, signIn } from './people.ts';

async function send(page: Page, text: string): Promise<void> {
	await page.getByRole('textbox', { name: /^Message to/ }).fill(text);
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByText(text, { exact: true })).toBeVisible();
	await expect(page.getByRole('textbox', { name: /^Message to/ })).toHaveValue('');
}

test('members chat with the whole group and on their own floor', async ({ browser }) => {
	const label = 'chat';
	const owner = await signIn(browser, `${label}-olga`);
	await createGroup(owner, `${label} ${run}`, false);
	const link = await makeInvite(owner);
	const member = await signIn(browser, `${label}-noor`, new URL(link).pathname);
	await member.getByLabel('Your name').fill('Noor');
	await member.getByLabel('House number').fill('12b');
	await member.getByLabel('Your floor').selectOption('First floor');
	await member.getByRole('button', { name: 'Join' }).click();
	await expect(member.getByRole('heading', { name: /^You are in/ })).toBeVisible();

	const chat = `http://${label}-${run}.closeknit.localhost:4173/chat?lang=en`;
	await member.goto(chat);
	await member.getByRole('link', { name: /^Whole group/ }).click();
	await expect(member.getByText('No messages yet.')).toBeVisible();
	await send(member, 'Wie heeft er een ladder?');

	// The owner sees it with name and house number, and may delete it.
	await owner.goto(chat);
	await expect(owner.getByRole('link', { name: /^First floor/ })).toHaveCount(0);
	await owner.getByRole('link', { name: /^Whole group/ }).click();
	await expect(owner.getByText('Wie heeft er een ladder?')).toBeVisible();
	await expect(owner.getByText('Noor · no. 12b')).toBeVisible();
	await send(owner, 'Ik, kom maar langs');

	// The floor chat is for Noor's floor only.
	await member.goto(chat);
	await member.getByRole('link', { name: /^First floor/ }).click();
	await send(member, 'Fietsen in de gang?');
	const floorUrl = member.url();
	await owner.goto(floorUrl);
	await expect(owner.getByRole('heading', { level: 1, name: 'First floor' })).toHaveCount(0);

	// Deleting one's own message.
	await member.getByRole('button', { name: 'Delete my message' }).click();
	await expect(member.getByText('Fietsen in de gang?')).toHaveCount(0);
	await expect(member.getByText('No messages yet.')).toBeVisible();

	// The way back to the group keeps the language.
	await member.getByRole('link', { name: 'Group', exact: true }).click();
	await expect(member).toHaveURL(new URL('/?lang=en', chat).href);
});
