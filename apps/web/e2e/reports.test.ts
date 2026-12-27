// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Browser, type Page } from '@playwright/test';
import { createGroup, expectNoSideways, groupWithTwo, makeInvite, run, signIn } from './people.ts';

async function joinAs(browser: Browser, link: string, who: string, name: string): Promise<Page> {
	const page = await signIn(browser, who, new URL(link).pathname);
	await page.getByLabel('Your name').fill(name);
	await page.getByRole('button', { name: 'Join' }).click();
	await expect(page.getByRole('heading', { name: /^You are in/ })).toBeVisible();
	return page;
}

test('a member reports, the owner removes with reasons, the writer sees why', async ({
	browser
}) => {
	const owner = await signIn(browser, 'meld-olga');
	await createGroup(owner, `Meld ${run}`, false);
	const link = await makeInvite(owner);
	const writer = await joinAs(browser, link, 'meld-noor', 'Noor');
	const reporter = await joinAs(browser, link, 'meld-sam', 'Sam');
	const group = `http://meld-${run}.closeknit.localhost:4173`;

	await writer.goto(`${group}/prikbord?lang=en`);
	await writer.getByText('Write a message').click();
	await writer.getByLabel('Title').fill('Goedkope zonnepanelen');
	await writer.getByRole('button', { name: 'Post' }).click();
	await writer.getByRole('link', { name: 'Goedkope zonnepanelen', exact: true }).click();
	await writer.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	const address = writer.url();
	// No report button on one's own message.
	await expect(writer.locator('summary', { hasText: 'Report' })).toHaveCount(0);

	await reporter.goto(address);
	await reporter.locator('summary', { hasText: 'Report' }).click();
	await reporter.getByLabel('It is advertising or spam').check();
	await reporter.getByLabel('Explanation').fill('Reclame van buiten het gebouw');
	await reporter.getByRole('button', { name: 'Send report' }).click();
	await expect(reporter.getByRole('status')).toHaveText(/^Reported\./);

	// A member sees only their own reports; the owner sees what to review.
	await reporter.goto(`${group}/meldingen?lang=en`);
	await expect(reporter.getByRole('heading', { name: 'To review' })).toHaveCount(0);
	await expect(reporter.getByText('Being reviewed')).toBeVisible();

	await owner.goto(`${group}/meldingen?lang=en`);
	await expect(owner.getByText('Reclame van buiten het gebouw')).toBeVisible();
	await expect(owner.getByText('Sam')).toHaveCount(0);
	await owner.getByLabel('Delete').check();
	await owner.getByLabel('Reasons').fill('Reclame hoort niet op het prikbord.');
	await owner.getByRole('button', { name: 'Save decision' }).click();
	await expect(owner.getByText('There is nothing to review.')).toBeVisible();

	expect((await owner.goto(address))?.status()).toBe(404);
	await reporter.reload();
	await expect(reporter.getByText('Deleted', { exact: true })).toBeVisible();
	await expect(reporter.getByText('Reclame hoort niet op het prikbord.')).toBeVisible();

	await writer.goto(`${group}/meldingen?lang=en`);
	await expect(writer.getByRole('heading', { name: 'Deleted of yours' })).toBeVisible();
	await expect(writer.getByText('Reclame hoort niet op het prikbord.')).toBeVisible();
	await expect(writer.getByText('It is advertising or spam')).toBeVisible();
});

test('the owner deletes without a report only with reasons, and the writer sees them', async ({
	browser
}) => {
	const [owner, noor] = await groupWithTwo(browser, 'reden', '/prikbord');
	const group = `http://reden-${run}.closeknit.localhost:4173`;
	await noor.getByText('Write a message').click();
	await noor.getByLabel('Title').fill('Goedkope matrassen');
	await noor.getByRole('button', { name: 'Post' }).click();
	await noor.getByRole('link', { name: 'Goedkope matrassen', exact: true }).click();
	await noor.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	const address = noor.url();
	for (const text of ['Bel mij', 'Eigen reactie']) {
		await noor.getByLabel('Reply', { exact: true }).fill(text);
		await noor.getByRole('button', { name: 'Post' }).click();
		await expect(noor.locator('.comments li p.text', { hasText: text })).toBeVisible();
	}
	// One's own goes without reasons.
	const mine = noor.getByRole('listitem').filter({ hasText: 'Eigen reactie' });
	await mine.getByRole('button', { name: /^Delete the reply/ }).click();
	await expect(noor.getByText('Eigen reactie')).toHaveCount(0);

	await owner.goto(address);
	const reply = owner.getByRole('listitem').filter({ hasText: 'Bel mij' });
	await reply.locator('summary', { hasText: 'Delete' }).click();
	await expect(reply.getByLabel('Reasons')).toHaveAttribute('required');
	// Past the check in the browser, the server asks too.
	await reply.getByLabel('Reasons').fill('   ');
	await reply.getByRole('button', { name: 'Delete' }).click();
	await expect(reply.getByRole('alert')).toHaveText('Write reasons of at most 2000 characters.');
	await expectNoSideways(owner);
	await reply.getByLabel('Reasons').fill('Geen telefoonnummers op het prikbord.');
	await reply.getByRole('button', { name: 'Delete' }).click();
	await expect(owner.getByText('Bel mij')).toHaveCount(0);

	await owner.locator('summary', { hasText: 'Delete' }).click();
	await owner.getByLabel('Reasons').fill('Reclame van buiten.');
	await owner.getByRole('button', { name: 'Delete' }).click();
	await owner.waitForURL(/\/prikbord\?/);

	await noor.goto(`${group}/chat/groep?lang=en`);
	await noor.getByRole('textbox', { name: /^Message to/ }).fill('Koop matrassen!');
	await noor.getByRole('button', { name: 'Send' }).click();
	await owner.goto(`${group}/chat/groep?lang=en`);
	const said = owner.getByRole('listitem').filter({ hasText: 'Koop matrassen!' });
	await said.locator('summary', { hasText: 'Delete' }).click();
	await said.getByLabel('Reasons').fill('Ook niet in de chat.');
	await said.getByRole('button', { name: 'Delete' }).click();
	await expect(owner.getByText('Koop matrassen!')).toHaveCount(0);

	await noor.goto(`${group}/meldingen?lang=en`);
	await expect(noor.getByRole('heading', { name: 'Deleted of yours' })).toBeVisible();
	for (const reason of [
		'Geen telefoonnummers op het prikbord.',
		'Reclame van buiten.',
		'Ook niet in de chat.'
	]) {
		await expect(noor.getByText(reason)).toBeVisible();
	}
	await expect(noor.getByText('Reported as')).toHaveCount(0);
});
