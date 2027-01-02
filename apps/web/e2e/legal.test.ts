// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test } from '@playwright/test';

test('the sign-in page links to the privacy statement', async ({ page }) => {
	await page.goto('/inloggen?lang=nl');
	await page.getByRole('link', { name: 'privacyverklaring' }).click();
	await expect(page).toHaveURL(/\/privacy\?lang=nl$/);
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Privacy');
});

for (const lang of ['nl', 'en', 'de', 'fr', 'es', 'it']) {
	test(`the name and the sign-in link stay on one line on a phone in ${lang}`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		const lines = (selector: string) =>
			page.locator(selector).evaluate((element) => {
				const range = document.createRange();
				range.selectNodeContents(element);
				return new Set([...range.getClientRects()].map((rect) => Math.round(rect.top))).size;
			});
		await page.goto(`/inloggen?lang=${lang}`);
		expect(await lines('header .brand > span')).toBe(1);
		await page.goto(`/?lang=${lang}`);
		expect(await lines('header > a')).toBe(1);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
	});
}

for (const path of ['/privacy', '/impressum', '/contact']) {
	for (const lang of ['nl', 'en', 'de', 'fr', 'es', 'it']) {
		test(`${path} in ${lang} fits a phone and names a contact`, async ({ page }) => {
			await page.setViewportSize({ width: 390, height: 844 });
			const response = await page.goto(`${path}?lang=${lang}`);
			expect(response?.status()).toBe(200);
			await expect(page.locator('main')).toContainText('pieter@regoort.me');
			const width = await page.evaluate(() => document.documentElement.scrollWidth);
			expect(width).toBe(390);
		});
	}
}

for (const [lang, title] of [
	['nl', 'Voorwaarden'],
	['en', 'Terms']
]) {
	test(`the footer leads to the terms in ${lang}, which fit a phone`, async ({ page }) => {
		await page.setViewportSize({ width: 390, height: 844 });
		await page.goto(`/inloggen?lang=${lang}`);
		await page.getByRole('contentinfo').getByRole('link', { name: title }).click();
		await expect(page).toHaveURL(new RegExp(`/voorwaarden\\?lang=${lang}$`));
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
		expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
	});
}

test('the contact form checks, keeps what was typed, and confirms', async ({ page }) => {
	await page.goto('/impressum?lang=nl');
	await page.getByRole('link', { name: 'contactformulier', exact: true }).click();
	await expect(page).toHaveURL(/\/contact\?lang=nl$/);
	await page.getByLabel('E-mailadres').fill('ada,eve@example.org');
	await page.getByLabel('Bericht').fill('Klopt dit?');
	await page.locator('form').evaluate((form: HTMLFormElement) => (form.noValidate = true));
	await page.getByRole('button', { name: 'Versturen' }).click();
	await expect(page.getByRole('alert')).toHaveText('Vul een geldig e-mailadres in.');
	await expect(page.getByLabel('Bericht')).toHaveValue('Klopt dit?');
	await page.getByLabel('E-mailadres').fill('ada@example.org');
	await page.getByRole('button', { name: 'Versturen' }).click();
	await expect(page.getByRole('status')).toHaveText(/Je bericht is verstuurd/);
});

test('in German the statement and the terms are in English and say so', async ({ page }) => {
	for (const [path, title] of [
		['/privacy', 'Privacy'],
		['/voorwaarden', 'Terms']
	] as const) {
		await page.goto(`${path}?lang=de`);
		await expect(page.locator('html')).toHaveAttribute('lang', 'de');
		await expect(page.getByText('nur auf Englisch und Niederländisch')).toBeVisible();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
		await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'en');
	}
	await page.goto('/impressum?lang=de');
	await expect(page.getByText('Angaben gemäß § 5 DDG')).toHaveCount(1);
});

test('a report can be sent in German', async ({ page }) => {
	await page.goto('/melden?lang=de');
	await page.getByLabel('Wo steht es?').fill('Prikbord');
	await page.getByRole('radio', { name: 'Etwas anderes' }).check();
	await page.getByLabel('Begründung').fill('Nur ein Test.');
	await page.getByLabel('Name', { exact: true }).fill('Ada');
	await page.getByLabel('E-Mail-Adresse').fill('ada@example.org');
	await page.getByRole('checkbox').check();
	await page.getByRole('button', { name: 'Meldung senden' }).click();
	await expect(page.getByText('Deine Meldung ist eingegangen')).toBeVisible();
});

test('the language switch works on the pages with a form', async ({ page }) => {
	for (const [path, dutch, german] of [
		['/inloggen', 'Inloggen', 'Einloggen'],
		['/contact', 'Contact', 'Kontakt'],
		['/melden', 'Melden', 'Melden']
	] as const) {
		await page.goto(`${path}?lang=nl`);
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(dutch);
		await page.getByRole('link', { name: 'DE', exact: true }).click();
		await expect(page).toHaveURL(new RegExp(`${path}\\?lang=de$`));
		await expect(page.locator('html')).toHaveAttribute('lang', 'de');
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(german);
	}
});

test('in French the statement and the terms are in English and say so', async ({ page }) => {
	for (const [path, title] of [
		['/privacy', 'Privacy'],
		['/voorwaarden', 'Terms']
	] as const) {
		await page.goto(`${path}?lang=fr`);
		await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
		await expect(page.getByText('n’existe qu’en anglais et en néerlandais')).toBeVisible();
		await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
		await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'en');
	}
	await page.goto('/impressum?lang=fr');
	await expect(page.getByText('Informations selon § 5 DDG')).toHaveCount(1);
	await expect(page.getByText('La version allemande fait foi.')).toBeVisible();
});

test('a report can be sent in French', async ({ page }) => {
	await page.goto('/melden?lang=fr');
	await page.getByLabel('Où est-ce ?').fill('Tableau d’affichage');
	await page.getByRole('radio', { name: 'Autre chose' }).check();
	await page.getByLabel('Explication').fill('Juste un essai.');
	await page.getByLabel('Nom', { exact: true }).fill('Ada');
	await page.getByLabel('Adresse e-mail').fill('ada@example.org');
	await page.getByRole('checkbox').check();
	await page.getByRole('button', { name: 'Envoyer le signalement' }).click();
	await expect(page.getByText('Votre signalement est arrivé')).toBeVisible();
});

for (const [lang, line, impressum, fixed] of [
	[
		'es',
		'Este texto solo existe en inglés y en neerlandés.',
		'Datos conforme al § 5 DDG',
		'Prevalece la versión alemana.'
	],
	[
		'it',
		'Questo testo esiste solo in inglese e in olandese.',
		'Informazioni ai sensi del § 5 DDG',
		'Fa fede la versione tedesca.'
	]
] as const) {
	test(`in ${lang} the statement and the terms are in English and say so`, async ({ page }) => {
		for (const [path, title] of [
			['/privacy', 'Privacy'],
			['/voorwaarden', 'Terms']
		] as const) {
			await page.goto(`${path}?lang=${lang}`);
			await expect(page.locator('html')).toHaveAttribute('lang', lang);
			await expect(page.getByText(line)).toBeVisible();
			await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
			await expect(page.getByRole('heading', { level: 1 })).toHaveAttribute('lang', 'en');
		}
		await page.goto(`/impressum?lang=${lang}`);
		await expect(page.getByText(impressum)).toHaveCount(1);
		await expect(page.getByText(fixed)).toBeVisible();
	});
}

test('a report can be sent in Spanish', async ({ page }) => {
	await page.goto('/melden?lang=es');
	await page.getByLabel('¿Dónde está?').fill('Tablón');
	await page.getByRole('radio', { name: 'Otra cosa' }).check();
	await page.getByLabel('Explicación').fill('Solo una prueba.');
	await page.getByLabel('Nombre', { exact: true }).fill('Ada');
	await page.getByLabel('Correo electrónico').fill('ada@example.org');
	await page.getByRole('checkbox').check();
	await page.getByRole('button', { name: 'Enviar denuncia' }).click();
	await expect(page.getByText('Tu denuncia ha llegado')).toBeVisible();
});

test('a report can be sent in Italian', async ({ page }) => {
	await page.goto('/melden?lang=it');
	await page.getByLabel('Dov’è?').fill('Bacheca');
	await page.getByRole('radio', { name: 'Qualcos’altro' }).check();
	await page.getByLabel('Spiegazione').fill('Solo una prova.');
	await page.getByLabel('Nome', { exact: true }).fill('Ada');
	await page.getByLabel('Indirizzo e-mail').fill('ada@example.org');
	await page.getByRole('checkbox').check();
	await page.getByRole('button', { name: 'Invia segnalazione' }).click();
	await expect(page.getByText('La tua segnalazione è arrivata')).toBeVisible();
});
