// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';
import { createDb, schema } from '@closeknit/db';
import { eq } from 'drizzle-orm';
import { expectNoSideways, groupWithTwo, run, signIn, site } from './people.ts';

/** Operators are added by hand, as the owner role. */
async function makeOperator(who: string): Promise<void> {
	const url = process.env.DATABASE_OWNER_URL;
	if (!url) throw new Error('DATABASE_OWNER_URL is not set');
	const { db, close } = createDb(url, { max: 1 });
	const { users, operators } = schema;
	const [user] = await db
		.select({ id: users.id })
		.from(users)
		.where(eq(users.email, `${who}-${run}@example.eu`));
	await db.insert(operators).values({ userId: user!.id });
	await close();
}

test('someone without an account reports, Closeknit decides, the writer sees why', async ({
	browser,
	page
}) => {
	const [owner, noor] = await groupWithTwo(browser, 'formulier', '/prikbord');
	await noor.getByText('Write a message').click();
	await noor.getByLabel('Title').fill('Valse kaartjes te koop');
	await noor.getByRole('button', { name: 'Post' }).click();
	await noor.getByRole('link', { name: 'Valse kaartjes te koop', exact: true }).click();
	await noor.waitForURL(/\/prikbord\/[0-9a-f-]{36}/);
	const address = noor.url();

	await page.goto('/impressum?lang=en');
	await page.getByRole('link', { name: 'Report', exact: true }).click();
	await expectNoSideways(page);
	await page.locator('form').evaluate((form: HTMLFormElement) => (form.noValidate = true));
	await page.getByLabel('Where is it?').fill(address);
	await page.getByLabel('It is a crime or otherwise unlawful').check();
	await page.getByLabel('Explanation').fill('These tickets are forged.');
	await page.getByRole('button', { name: 'Send report' }).click();
	await expect(page.getByRole('alert')).toHaveText('Enter your name.');
	await expect(page.getByLabel('Where is it?')).toHaveValue(address);
	await expect(page.getByLabel('It is a crime or otherwise unlawful')).toBeChecked();
	await page.getByLabel('Name', { exact: true }).fill('Ada');
	await page.getByLabel('E-mail address').fill('ada@example.org');
	await page.getByLabel(/^I believe in good faith/).check();
	await page.getByRole('button', { name: 'Send report' }).click();
	await expect(page.getByRole('status')).toHaveText(
		/^Your report has arrived, number [0-9a-f]{8}\./
	);

	// The owner of the group is not an operator.
	expect((await owner.goto(`${site}/beheer/meldingen?lang=en`))?.status()).toBe(404);

	const operator = await signIn(browser, 'formulier-beheer');
	await makeOperator('formulier-beheer');
	await operator.goto(`${site}/beheer/meldingen?lang=en`);
	await expectNoSideways(operator);
	const notice = operator.getByRole('article').filter({ hasText: address });
	await expect(notice.getByText('Ada, ada@example.org')).toBeVisible();
	await expect(notice.getByRole('blockquote')).toHaveText('Valse kaartjes te koop');
	await notice.getByLabel('Delete').check();
	await notice.getByLabel('Reasons').fill('Forged tickets are fraud.');
	await notice.getByRole('button', { name: 'Save decision' }).click();
	await expect(notice).toHaveCount(0);

	expect((await owner.goto(address))?.status()).toBe(404);
	await noor.goto(new URL('/meldingen?lang=en', address).href);
	await expect(noor.getByText('Forged tickets are fraud.')).toBeVisible();
	await expect(noor.getByText(/^Closeknit made this decision/)).toBeVisible();
	await expect(noor.getByText('Ada')).toHaveCount(0);
});

test('sexual abuse of children can be reported without a name', async ({ page }) => {
	await page.goto('/melden?lang=nl');
	await page.getByLabel('Waar staat het?').fill('Prikbord van een groep');
	await page.getByLabel('Seksueel misbruik van kinderen').check();
	await page.getByLabel('Toelichting').fill('Toelichting');
	await page.getByLabel(/^Ik ben er te goeder trouw/).check();
	await page.getByRole('button', { name: 'Melding versturen' }).click();
	await expect(page.getByRole('status')).toHaveText(/geen e-mailadres/);
});
