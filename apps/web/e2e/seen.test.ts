// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { groupWithTwo, run } from './people.ts';

test('what is new shows in the navigation and on the message until the page is opened', async ({
	browser
}) => {
	const label = 'seen';
	const [owner, member] = await groupWithTwo(browser, label, '/prikbord');
	const home = `http://${label}-${run}.closeknit.localhost:4173/?lang=en`;
	const nav = owner.getByRole('navigation');

	// Noor writes on the board.
	await member.getByText('Write a message').click();
	await member.getByLabel('Title').fill('Pakketje bij de buren');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(
		member.getByRole('heading', { level: 2, name: 'Pakketje bij de buren' })
	).toBeVisible();
	// Her own message is not new to her.
	await expect(
		member.getByRole('navigation').getByRole('link', { name: /new message/ })
	).toHaveCount(0);

	await owner.goto(home);
	await expect(nav.getByRole('link', { name: 'Board 1 new message' })).toBeVisible();
	await expect(nav.getByRole('link', { name: /Chat .*new/ })).toHaveCount(0);

	// Opening the board shows which message is new, and clears the count.
	await nav.getByRole('link', { name: 'Board 1 new message' }).click();
	await expect(owner.getByRole('heading', { level: 1 })).toBeVisible();
	await expect(
		owner.locator('li.post', { hasText: 'Pakketje bij de buren' }).getByText('New')
	).toBeVisible();
	await expect(nav.getByRole('link', { name: /new message/ })).toHaveCount(0);

	// The next visit shows nothing new any more.
	await owner.goto(home);
	await expect(nav.getByRole('link', { name: /new/ })).toHaveCount(0);
	await owner.getByRole('link', { name: 'Board', exact: true }).click();
	await expect(
		owner.getByRole('heading', { level: 2, name: 'Pakketje bij de buren' })
	).toBeVisible();
	await expect(owner.locator('li.post').getByText('New', { exact: true })).toHaveCount(0);
});
