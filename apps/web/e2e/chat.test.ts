// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Page } from '@playwright/test';
import { createGroup, expectNoSideways, groupWithTwo, makeInvite, run, signIn } from './people.ts';

/** Messages as shown; the edit form of one's own message holds the same text. */
const bubble = (page: Page, text: string) => page.locator('p.bubble').filter({ hasText: text });

async function send(page: Page, text: string): Promise<void> {
	await page.getByRole('textbox', { name: /^Message to/ }).fill(text);
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(bubble(page, text)).toBeVisible();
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

	const chat = `http://${label}-${run}.pantoffel.localhost:4173/chat?lang=en`;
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

test('members search the chat, find nothing from a floor they are not on, and clear it', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'zoekchat', '/chat');
	const chat = `http://zoekchat-${run}.pantoffel.localhost:4173/chat?lang=en`;
	await member.goto(chat);
	await member.getByRole('link', { name: /^Whole group/ }).click();
	await send(member, 'Wie heeft er een ladder?');
	await owner.goto(chat);
	await owner.getByRole('link', { name: /^Whole group/ }).click();
	await send(owner, 'Ik, kom maar langs');
	await member.goto(chat);
	await member.getByRole('link', { name: /^First floor/ }).click();
	await send(member, 'Fietsen in de gang?');

	const search = async (page: Page, q: string) => {
		await page.getByRole('searchbox', { name: 'Search' }).fill(q);
		await page.getByRole('button', { name: 'Search' }).click();
		await expect(page).toHaveURL((url) => url.searchParams.get('q') === q);
	};

	// The owner finds a message in the whole group, with writer, date and channel, and gets there.
	await owner.goto(chat);
	await owner.getByRole('link', { name: /^Whole group/ }).click();
	await search(owner, 'ladder');
	await expect(owner.locator('.results .name')).toHaveText('Noor');
	await expect(owner.locator('.results time')).toHaveCount(1);
	await expect(owner.locator('.results').getByText('Whole group')).toBeVisible();
	await owner.getByRole('link', { name: 'Wie heeft er een ladder?' }).click();
	await expect(owner).toHaveURL(/#message-/);
	await expect(owner.getByText('Wie heeft er een ladder?', { exact: true })).toBeVisible();

	// No message from a floor chat the owner is not on; clearing brings the chat back.
	await search(owner, 'fietsen');
	await expect(owner.getByText('No messages found for ‘fietsen’.')).toBeVisible();
	await owner.getByRole('link', { name: 'Clear search' }).click();
	await expect(owner).not.toHaveURL((url) => url.searchParams.has('q'));
	await expect(owner.getByRole('searchbox', { name: 'Search' })).toHaveValue('');
	await expect(bubble(owner, 'Ik, kom maar langs')).toBeVisible();

	// The member finds the message on their own floor; the link goes to that channel.
	await member.goto(chat);
	await member.getByRole('link', { name: /^First floor/ }).click();
	await search(member, 'fietsen');
	await member.getByRole('link', { name: 'Fietsen in de gang?' }).click();
	await expect(member).toHaveURL(/\/chat\/[0-9a-f-]{36}\?lang=en#message-/);
	await expect(member.getByRole('heading', { level: 1, name: 'First floor' })).toBeVisible();
	await expect(bubble(member, 'Fietsen in de gang?')).toBeVisible();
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
	await owner.goto(`http://chatmeld-${run}.pantoffel.localhost:4173/meldingen?lang=en`);
	await expect(owner.getByText('Rot toch op')).toBeVisible();
	await expect(owner.getByText('Iets anders')).toHaveCount(0);
	await expect(owner.getByText('Sam')).toHaveCount(0);
	await owner.getByLabel('Delete').check();
	await owner.getByLabel('Reasons').fill('Zo praten we niet met elkaar.');
	await owner.getByRole('button', { name: 'Save decision' }).click();
	await expect(owner.getByText('There is nothing to review.')).toBeVisible();

	await noor.reload();
	await expect(bubble(noor, 'Iets anders')).toBeVisible();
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
	await expect(member).toHaveURL(/#message-/);
	await expect(member.locator('p.bubble')).toHaveText('Hersteld bericht');
	await expect(member.getByText('Tikfout')).toHaveCount(0);
	await expect(member.getByText(/\bedited /i)).toBeVisible();

	await owner.reload();
	await expect(owner.locator('p.bubble')).toHaveText('Hersteld bericht');
	await expect(owner.getByText(/\bedited /i)).toBeVisible();
});
