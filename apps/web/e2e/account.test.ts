// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { createGroup, makeInvite, run, signIn, site } from './people.ts';

async function downloadJson(page: Page, name: string) {
	const pending = page.waitForEvent('download');
	await page.getByRole('link', { name, exact: true }).click();
	const download = await pending;
	const path = await download.path();
	if (!path) throw new Error('The browser did not save the download');
	return {
		filename: download.suggestedFilename(),
		data: JSON.parse(await readFile(path, 'utf8'))
	};
}

test('a new account name shows in the member list and the account download is JSON', async ({
	browser
}) => {
	const owner = await signIn(browser, 'account');
	await createGroup(owner, `Account ${run}`, false);
	const group = new URL(owner.url()).origin;
	const invitation = await makeInvite(owner);
	const member = await signIn(browser, 'account-member', new URL(invitation).pathname);
	await member.getByLabel('Your name').fill('Noor');
	await member.getByRole('button', { name: 'Join' }).click();
	await expect(member.getByRole('heading', { name: /^You are in/ })).toBeVisible();

	await owner.goto(`${site}/inloggen?lang=en`);
	await owner.getByLabel('Your name').fill('Olga Nieuw');
	await owner.getByRole('button', { name: 'Save name' }).click();
	await expect(owner.getByRole('status')).toHaveText('Your name has been saved.');
	await member.goto(`${group}/leden?lang=en`);
	await expect(member.getByText('Olga Nieuw', { exact: true })).toBeVisible();

	const { filename, data } = await downloadJson(owner, 'Download data');
	expect(filename).toBe('closeknit-account.json');
	expect(data.profile.email).toBe(`account-${run}@example.eu`);
	expect(data.profile.displayName).toBe('Olga Nieuw');
	expect(data.groups).toHaveLength(1);
	expect(data.groups[0].name).toBe(`Account ${run}`);
});

test('an owner downloads valid group JSON and an ordinary member gets 404', async ({ browser }) => {
	const owner = await signIn(browser, 'group-export');
	const groupName = `Export ${run}`;
	await createGroup(owner, groupName, false);
	const group = new URL(owner.url()).origin;
	const invitation = await makeInvite(owner);
	const member = await signIn(browser, 'group-export-member', new URL(invitation).pathname);
	await member.getByLabel('Your name').fill('Noor');
	await member.getByRole('button', { name: 'Join' }).click();
	await expect(member.getByRole('heading', { name: /^You are in/ })).toBeVisible();

	await owner.goto(`${group}/?lang=en`);
	const { filename, data } = await downloadJson(owner, 'Download group data');
	expect(filename).toBe(`closeknit-export-${run}.json`);
	expect(data.group.name).toBe(groupName);
	expect(data.floors.map((floor: { name: string }) => floor.name)).toEqual([
		'Ground floor',
		'First floor'
	]);
	expect(data.members.map((row: { displayName: string }) => row.displayName)).toEqual(
		expect.arrayContaining(['Olga', 'Noor'])
	);

	await member.goto(`${group}/?lang=en`);
	await expect(member.getByRole('link', { name: 'Download group data' })).toHaveCount(0);
	expect((await member.goto(`${group}/export?lang=en`))?.status()).toBe(404);
});
