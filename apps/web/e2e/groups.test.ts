// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { createGroup, makeInvite, openLink, run, signIn, site } from './people.ts';

test('from a new group to a member who is let in, on the subdomain of the group', async ({
	browser
}) => {
	const name = `Hof ${run}`;
	const group = `http://hof-${run}.closeknit.localhost:4173`;
	const owner = await signIn(browser, 'eigenaar');
	await createGroup(owner, name, true);
	expect(new URL(owner.url()).origin).toBe(group);
	const link = await makeInvite(owner);
	await expect(owner.getByText('can ask to join')).toBeVisible();
	// On paper: the code and the link, not the fields and buttons around them.
	await owner.emulateMedia({ media: 'print' });
	await expect(owner.getByText('Scan the code to join.')).toBeVisible();
	await expect(owner.getByLabel('Link', { exact: true })).toBeHidden();
	await expect(owner.getByRole('button')).toHaveCount(0);
	await owner.emulateMedia({ media: 'screen' });
	expect(link).toMatch(/^http:\/\/closeknit\.localhost:4173\/uitnodiging\/[\w-]{43}$/);

	// Not signed in: the page sends the visitor to sign in, and back again.
	const context = await browser.newContext();
	const guest = await context.newPage();
	await guest.goto(`${link}?lang=en`);
	await expect(guest.getByRole('heading', { name })).toBeVisible();
	// An invitation link describes the site, not the group or its address.
	await expect(guest.locator('meta[name="description"]')).toHaveAttribute(
		'content',
		'A private, open-source meeting place for your building, hosted in Europe.'
	);
	const invitationMeta = await guest
		.locator('meta[content]')
		.evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content') ?? ''));
	for (const content of invitationMeta) {
		expect(content).not.toContain(name);
		expect(content).not.toContain(`hof-${run}`);
	}
	await guest.getByRole('link', { name: 'Sign in' }).click();
	await guest.waitForURL('**/inloggen?*');
	const next = new URL(guest.url()).searchParams.get('next');
	expect(next).toBe(new URL(link).pathname);
	await openLink(guest, 'buur', next!);
	expect(new URL(guest.url()).pathname).toBe(next);

	await guest.getByLabel('Your name').fill('Noor');
	await guest.getByLabel('Your floor').selectOption('First floor');
	await guest.getByLabel('House number').fill('12b');
	await guest.getByRole('button', { name: 'Ask to join' }).click();
	await expect(guest.getByRole('heading', { name: 'Your request has been sent' })).toBeVisible();

	// Waiting: the group itself stays closed.
	await guest.goto(`${group}/leden?lang=en`);
	await expect(guest).toHaveURL(`${site}/groepen?lang=en`);
	await expect(guest.getByText('Waiting for approval')).toBeVisible();

	await owner.getByRole('link', { name: 'Members' }).click();
	await owner.getByRole('button', { name: 'Let Noor in' }).click();
	await expect(owner.getByText('First floor, no. 12b')).toBeVisible();

	await guest.reload();
	await guest.getByRole('link', { name }).click();
	await expect(guest.getByText('2 members')).toBeVisible();
	// A member sees no invitations, not even by typing the address.
	await expect(guest.getByRole('link', { name: 'Invite', exact: true })).toHaveCount(0);
	expect((await guest.goto(`${group}/uitnodigen`))?.status()).toBe(403);

	await guest.goto(`${group}/leden?lang=en`);
	await guest.getByText('Leave group').first().click();
	await guest.getByRole('button', { name: 'Leave group' }).click();
	await expect(guest.getByRole('heading', { name: `You are no longer in ${name}.` })).toBeVisible();
	await guest.goto(group);
	await expect(guest).toHaveURL(`${site}/groepen`);
});

test('a withdrawn invitation stops working', async ({ browser }) => {
	const owner = await signIn(browser, 'intrekker');
	await createGroup(owner, `Plein ${run}`, false);
	const link = await makeInvite(owner);

	const guest = await signIn(browser, 'laatkomer', new URL(link).pathname);
	await expect(guest.getByRole('button', { name: 'Join' })).toBeVisible();
	await owner.getByRole('button', { name: /^Withdraw/ }).click();
	await expect(owner.getByText('There are no active invitations.')).toBeVisible();

	await guest.getByLabel('Your name').fill('Laat');
	await guest.getByRole('button', { name: 'Join' }).click();
	await expect(guest.getByRole('alert')).toHaveText(/does not work/);
});

test('outsiders get the same answer for a real and an unknown group', async ({ browser }) => {
	const owner = await signIn(browser, 'gesloten');
	await createGroup(owner, `Dicht ${run}`, false);

	const outsider = await signIn(browser, 'buitenstaander');
	const anonymous = await (await browser.newContext()).newPage();
	for (const label of [`dicht-${run}`, `bestaat-niet-${run}`]) {
		await outsider.goto(`http://${label}.closeknit.localhost:4173/leden`);
		await expect(outsider).toHaveURL(`${site}/groepen`);
		await anonymous.goto(`http://${label}.closeknit.localhost:4173/leden`);
		await expect(anonymous).toHaveURL(`${site}/inloggen?next=/groepen`);
	}
});

test('a taken or reserved address is refused, with the form still filled in', async ({
	browser
}) => {
	const page = await signIn(browser, 'adres');
	await createGroup(page, `Bezet ${run}`, false);
	for (const [slug, message] of [
		[`bezet-${run}`, /already in use/],
		['mail', /not available/]
	] as const) {
		await page.goto(`${site}/groepen/nieuw?lang=en`);
		await page.getByLabel('Name of the group').fill('Tweede');
		await page.getByLabel('Address').fill(slug);
		await page.getByRole('button', { name: 'Create group' }).click();
		await expect(page.getByRole('alert')).toHaveText(message);
		await expect(page.getByLabel('Name of the group')).toHaveValue('Tweede');
	}
});

test('signing out on the site also closes the groups', async ({ browser }) => {
	const page = await signIn(browser, 'uitlogger');
	await createGroup(page, `Uit ${run}`, false);
	await page.goto(`${site}/inloggen?lang=en`);
	await page.getByRole('button', { name: 'Sign out', exact: true }).click();
	await page.goto(`http://uit-${run}.closeknit.localhost:4173/`);
	await expect(page).toHaveURL(/\/inloggen\?next=/);
});

test('a sign-in link never leads to another site', async ({ browser }) => {
	const page = await signIn(browser, 'omleiding', '//evil.example/groepen');
	expect(new URL(page.url()).origin).toBe(site);
	expect(new URL(page.url()).pathname).toBe('/inloggen');
});
