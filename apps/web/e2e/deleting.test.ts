// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Browser, type Page } from '@playwright/test';
import { createGroup, makeInvite, openLink, run, signIn, site } from './people.ts';

async function join(browser: Browser, who: string, link: string): Promise<Page> {
	const page = await signIn(browser, who, new URL(link).pathname);
	await page.getByLabel('Your name').fill('Noor');
	await page.getByRole('button', { name: 'Join' }).click();
	await expect(page.getByRole('heading', { name: /^You are in/ })).toBeVisible();
	return page;
}

test('a deleted account is signed out, and the address starts from nothing', async ({
	browser
}) => {
	const page = await signIn(browser, 'weg');
	await page.goto(`${site}/inloggen?lang=en`);
	await page.getByLabel('Your name').fill('Weg');
	await page.getByRole('button', { name: 'Save name' }).click();
	await expect(page.getByRole('status')).toHaveText('Your name has been saved.');
	await page.getByLabel('I understand that this cannot be undone').check();
	await page.getByRole('button', { name: 'Delete account' }).click();
	await expect(page.getByRole('heading', { name: 'Your account has been deleted' })).toBeVisible();

	await page.goto(`${site}/groepen?lang=en`);
	await expect(page).toHaveURL(/\/inloggen/);
	await expect(page.getByLabel('E-mail address')).toBeVisible();

	// Signing in with the same address makes a new, empty account.
	await openLink(page, 'weg');
	await page.goto(`${site}/inloggen?lang=en`);
	await expect(page.getByLabel('Your name')).toHaveValue('');
});

test('an owner hands the group over and then deletes the account', async ({ browser }) => {
	const name = `Overdracht ${run}`;
	const owner = await signIn(browser, 'overdrager');
	await createGroup(owner, name, false);
	const member = await join(browser, 'opvolger', await makeInvite(owner));

	await owner.goto(`${site}/inloggen?lang=en`);
	await expect(owner.getByRole('button', { name: 'Delete account' })).toHaveCount(0);
	await owner.getByRole('link', { name: `Hand over ${name}` }).click();
	await owner.getByText('Make owner', { exact: true }).click();
	await owner.getByRole('button', { name: 'Make Noor the owner' }).click();
	await expect(owner.getByText('Make owner', { exact: true })).toHaveCount(0);

	await owner.goto(`${site}/inloggen?lang=en`);
	await owner.getByLabel('I understand that this cannot be undone').check();
	await owner.getByRole('button', { name: 'Delete account' }).click();
	await expect(owner.getByRole('heading', { name: 'Your account has been deleted' })).toBeVisible();

	await member.goto(`${site}/groepen?lang=en`);
	await member.getByRole('link', { name }).click();
	await member.getByRole('link', { name: 'Members' }).click();
	await expect(member.getByText('Olga')).toHaveCount(0);
	await expect(member.getByRole('heading', { name: 'Delete group' })).toBeVisible();
});

test('only the owner deletes a group, after typing its name', async ({ browser }) => {
	const name = `Sloop ${run}`;
	const owner = await signIn(browser, 'sloper');
	await createGroup(owner, name, false);
	const group = new URL(owner.url()).origin;
	const member = await join(browser, 'bewoner', await makeInvite(owner));
	await member.goto(`${group}/leden?lang=en`);
	await expect(member.getByRole('heading', { name: 'Delete group' })).toHaveCount(0);

	await owner.goto(`${group}/leden?lang=en`);
	const field = owner.getByLabel(/^To confirm, type the name/);
	await field.fill('Something else');
	await owner.getByRole('button', { name: 'Delete group' }).click();
	await expect(owner.getByRole('alert')).toContainText('The name does not match');
	await field.fill(name);
	await owner.getByRole('button', { name: 'Delete group' }).click();
	await expect(owner.getByRole('heading', { name: `${name} has been deleted.` })).toBeVisible();

	await member.goto(`${group}/leden?lang=en`);
	await expect(member).toHaveURL(`${site}/groepen?lang=en`);
	await expect(member.getByRole('link', { name })).toHaveCount(0);
});
