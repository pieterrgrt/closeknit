// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type BrowserContext, type Page } from '@playwright/test';
import { createDb, createLoginToken, type Database } from '@closeknit/db';

const run = Date.now();
let database: Database;

test.beforeAll(() => {
	const url = process.env.DATABASE_URL;
	if (!url) throw new Error('DATABASE_URL is not set');
	database = createDb(url);
});

test.afterAll(async () => {
	await database.close();
});

/** A virtual platform authenticator (like Face ID) in Chromium, which always says yes. */
async function addAuthenticator(context: BrowserContext, page: Page): Promise<void> {
	const cdp = await context.newCDPSession(page);
	await cdp.send('WebAuthn.enable');
	await cdp.send('WebAuthn.addVirtualAuthenticator', {
		options: {
			protocol: 'ctap2',
			transport: 'internal',
			hasResidentKey: true,
			hasUserVerification: true,
			isUserVerified: true,
			automaticPresenceSimulation: true
		}
	});
}

async function signInByLink(page: Page, email: string): Promise<void> {
	const { token } = await createLoginToken(database.db, email);
	await page.goto(`/inloggen/link?token=${token}&lang=en`);
	await page.getByRole('button', { name: 'Sign in' }).click();
	await expect(page.getByRole('heading', { name: 'You are signed in' })).toBeVisible();
}

test('add a passkey after a link, then sign in with it', async ({ page, context }) => {
	await addAuthenticator(context, page);
	const email = `passkey-${run}@example.eu`;
	await signInByLink(page, email);

	await expect(page.getByText('You have no passkey yet.')).toBeVisible();
	await page.getByRole('button', { name: 'Add a passkey' }).click();
	await expect(page.getByRole('status')).toHaveText('Passkey added.');
	await expect(page.getByText(/not used yet/)).toBeVisible();

	await page.getByRole('button', { name: 'Sign out', exact: true }).click();
	await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
	expect(await context.cookies()).toEqual([]);

	await page.getByRole('button', { name: 'Sign in with a passkey' }).click();
	await expect(page.getByRole('heading', { name: 'You are signed in' })).toBeVisible();
	await expect(page.getByText(email)).toBeVisible();
	await expect(page.getByText(/last used/)).toBeVisible();
	const session = (await context.cookies()).find((c) => c.name === 'closeknit_session');
	expect(session?.httpOnly).toBe(true);

	// Removing the passkey means it no longer signs anyone in.
	await page.getByRole('button', { name: /^Remove passkey/ }).click();
	await expect(page.getByText('You have no passkey yet.')).toBeVisible();
	await page.getByRole('button', { name: 'Sign out', exact: true }).click();
	await page.getByRole('button', { name: 'Sign in with a passkey' }).click();
	await expect(page.getByRole('alert')).toHaveText(/did not work/);
	await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
});

test('passkey endpoints refuse what they should', async ({ request }) => {
	// Adding a passkey needs a session.
	expect((await request.post('/passkey/registratie/opties', { data: {} })).status()).toBe(401);
	expect((await request.post('/passkey/registratie', { data: {} })).status()).toBe(401);
	// Signing in needs a challenge from the same browser first.
	expect((await request.post('/passkey/inloggen', { data: { id: 'x' } })).status()).toBe(400);
	// Removing is a POST only.
	const response = await request.get('/passkey/verwijderen', { maxRedirects: 0 });
	expect(response.status()).toBe(303);
});
