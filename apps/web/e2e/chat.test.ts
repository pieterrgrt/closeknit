// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Page } from '@playwright/test';
import { createGroup, expectNoSideways, groupWithTwo, makeInvite, run, signIn } from './people.ts';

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

test('a neighbour reports a floor message; the owner sees only that one and removes it', async ({
	browser
}) => {
	const [owner, noor] = await groupWithTwo(browser, 'chatmeld', '/chat');
	const link = await makeInvite(owner);
	const sam = await signIn(browser, 'chatmeld-sam', new URL(link).pathname);
	await sam.getByLabel('Your name').fill('Sam');
	await sam.getByLabel('Your floor').selectOption('First floor');
	await sam.getByRole('button', { name: 'Join' }).click();
	await expect(sam.getByRole('heading', { name: /^You are in/ })).toBeVisible();

	await noor.getByRole('link', { name: /^First floor/ }).click();
	await send(noor, 'Rot toch op');
	await send(noor, 'Iets anders');
	await send(noor, 'Een lang verhaal. '.repeat(100).trim());
	// No report button on one's own messages.
	await expect(noor.locator('summary', { hasText: 'Report' })).toHaveCount(0);

	await sam.setViewportSize({ width: 390, height: 844 });
	await sam.goto(noor.url());
	const said = sam.getByRole('listitem').filter({ hasText: 'Rot toch op' });
	await said.locator('summary').click();
	await expect(said.getByText(/then see this one message/)).toBeVisible();
	await said.getByLabel('It insults, threatens or bullies someone').check();
	await said.getByRole('button', { name: 'Send report' }).click();
	await expect(said.getByRole('status')).toHaveText(/^Reported\./);
	await expect(said.getByRole('status')).toBeInViewport();

	// The owner is not on that floor.
	expect((await owner.goto(noor.url()))?.status()).toBe(404);
	await owner.goto(`http://chatmeld-${run}.closeknit.localhost:4173/meldingen?lang=en`);
	await expect(owner.getByText('Rot toch op')).toBeVisible();
	await expect(owner.getByText('Iets anders')).toHaveCount(0);
	await expect(owner.getByText('Sam')).toHaveCount(0);
	await owner.getByLabel('Delete').check();
	await owner.getByLabel('Reasons').fill('Zo praten we niet met elkaar.');
	await owner.getByRole('button', { name: 'Save decision' }).click();
	await expect(owner.getByText('There is nothing to review.')).toBeVisible();

	await noor.reload();
	await expect(noor.getByText('Iets anders')).toBeVisible();
	await expect(noor.getByText('Rot toch op')).toHaveCount(0);
});

test('a chat message can be edited by its author only, and says it was edited', async ({
	browser
}) => {
	test.setTimeout(60_000);
	const [owner, member] = await groupWithTwo(browser, 'chatbewerk', '/chat');
	await member.getByRole('link', { name: /^Whole group/ }).click();
	await send(member, 'Tikfout');
	const address = member.url();

	await owner.goto(address);
	await expect(owner.getByText('Tikfout')).toBeVisible();
	await expect(owner.locator('summary', { hasText: 'Edit' })).toHaveCount(0);

	await member.reload();
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(1);
	await member.locator('summary', { hasText: 'Edit' }).click();
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	const form = member.locator('details').filter({ hasText: 'Edit' });
	await form.getByLabel('Edit message').fill('Hersteld bericht');
	await form.getByRole('button', { name: 'Save' }).click();
	const bubbles = (page: Page) => page.locator('p.bubble');
	await expect(bubbles(member)).toHaveText('Hersteld bericht');
	await expect(member.getByText('Tikfout')).toHaveCount(0);
	await expect(member.getByText(/\bedited /i)).toBeVisible();

	await owner.reload();
	await expect(bubbles(owner)).toHaveText('Hersteld bericht');
	await expect(owner.getByText(/\bedited /i)).toBeVisible();
});
