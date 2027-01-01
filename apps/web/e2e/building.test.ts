// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { expectNoSideways, groupWithTwo } from './people.ts';

test('an admin fills in the page about the building and a member reads it', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'gebouw', '/gebouw');
	await expect(owner.getByRole('link', { name: 'Building', exact: true })).toHaveAttribute(
		'aria-current',
		'page'
	);
	await expect(member.getByText('Nothing here yet.')).toHaveCount(4);
	await expect(member.getByText('Edit', { exact: true })).toHaveCount(0);

	await owner.getByText('Edit', { exact: true }).click();
	await owner.getByRole('textbox', { name: 'Emergency numbers' }).fill('Lift: 020 123 45 67');
	await owner
		.getByRole('textbox', { name: 'House rules' })
		.fill('Quiet after ten.\n<b>No bikes</b> in the hall.');
	await owner.getByRole('button', { name: 'Save' }).click();
	await expect(owner.getByText(/^Last changed on/)).toBeVisible();

	await member.reload();
	const rules = member.getByRole('region', { name: 'House rules' });
	// Plain text: tags are shown as typed, and the line break stays.
	await expect(rules).toContainText('<b>No bikes</b> in the hall.');
	expect(await rules.locator('p').innerText()).toContain('ten.\n<b>');
	await expect(member.getByText('Nothing here yet.')).toHaveCount(2);
	await expectNoSideways(member);
	await expectNoSideways(owner);

	// The form is not there for a member, and a request by hand is refused.
	const refused = await member.evaluate(async () => {
		const body = new URLSearchParams({ houseRules: 'Mine now' });
		const headers = { accept: 'application/json', 'x-sveltekit-action': 'true' };
		const response = await fetch('/gebouw?/save', { method: 'POST', body, headers });
		return response.json();
	});
	expect(refused).toMatchObject({ type: 'failure', status: 403 });
	await member.reload();
	await expect(rules).toContainText('Quiet after ten.');

	// Without the limit of the browser, the server keeps what was typed and says what is wrong.
	await owner.getByText('Edit', { exact: true }).click();
	await owner
		.getByRole('textbox', { name: 'Contacts' })
		.evaluate((field) => (field as HTMLTextAreaElement).removeAttribute('maxlength'));
	await owner.getByRole('textbox', { name: 'Contacts' }).fill('x'.repeat(4001));
	await owner.getByRole('button', { name: 'Save' }).click();
	await expect(owner.getByRole('alert')).toContainText('Contacts is too long');
	await expect(owner.getByRole('textbox', { name: 'Contacts' })).toHaveValue('x'.repeat(4001));
});
