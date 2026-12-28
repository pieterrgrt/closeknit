// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { expectNoSideways, groupWithTwo } from './people.ts';

test('members vote in secret, change their vote, and the poll closes', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'peiling', '/peilingen');
	await member.getByText('Make a poll').click();
	await member.getByLabel('Question').fill('Which day?');
	await member.getByLabel('Answers').fill('Friday');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('alert')).toHaveText(/two to eight different answers/);
	await expect(member.getByLabel('Question')).toHaveValue('Which day?');
	await member.getByLabel('Answers').fill('Friday\nSaturday');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { name: 'Which day?' })).toBeVisible();

	await member.getByLabel('Friday').check();
	await member.getByRole('button', { name: 'Vote' }).click();
	await expect(member.getByText('1 person voted')).toBeVisible();
	await expect(member.getByText('Friday (your vote)')).toBeVisible();

	// No counts before voting, and no names after it.
	await owner.reload();
	await expect(owner.getByText('Result after voting')).toBeVisible();
	await expect(owner.getByRole('progressbar')).toHaveCount(0);
	await owner.getByLabel('Friday').check();
	await owner.getByRole('button', { name: 'Vote' }).click();
	await expect(owner.getByRole('progressbar', { name: 'Friday: 100%' })).toBeVisible();
	await owner.getByText('Change vote').click();
	await owner.getByRole('radio', { name: 'Saturday' }).check();
	await owner.getByRole('button', { name: 'Vote' }).click();
	await expect(owner.getByRole('progressbar', { name: 'Saturday: 50%' })).toBeVisible();
	await expectNoSideways(owner);

	await member.getByText('Manage').click();
	await member.getByRole('button', { name: 'Close now' }).click();
	await expect(member.getByRole('heading', { name: 'Closed' })).toBeVisible();
	await owner.reload();
	await expect(owner.getByRole('button', { name: 'Vote' })).toHaveCount(0);
	await expect(owner.getByText('2 people voted')).toBeVisible();
	await owner.goto(owner.url().replace('lang=en', 'lang=nl'));
	await expect(owner.getByText('2 mensen stemden')).toBeVisible();
	// The maker deletes their own poll without reasons.
	await member.getByText('Manage').click();
	await member.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(member.getByRole('heading', { name: 'Which day?' })).toHaveCount(0);
	await owner.reload();
	await expect(owner.getByRole('heading', { name: 'Which day?' })).toHaveCount(0);
});

test('a poll with several answers, for one floor', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'meer', '/peilingen');
	await member.getByText('Make a poll').click();
	await member.getByLabel('Question').fill('What do we need?');
	await member.getByLabel('Answers').fill('Lamp\nMat\nPlant');
	await member.getByLabel('More than one answer allowed').check();
	await member.getByLabel('For', { exact: true }).selectOption('First floor');
	await member.getByRole('button', { name: 'Post' }).click();
	await member.getByLabel('Lamp').check();
	await member.getByLabel('Plant').check();
	await member.getByRole('button', { name: 'Vote' }).click();
	await expect(member.getByText('1 person voted')).toBeVisible();
	await expect(member.getByRole('progressbar', { name: 'Plant: 100%' })).toBeVisible();
	await owner.reload();
	await expect(owner.getByText('There are no open polls.')).toBeVisible();
});
