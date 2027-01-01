// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { expect, test, type Page } from '@playwright/test';

const pages = [
	'/demo',
	'/demo/prikbord',
	'/demo/chat',
	'/demo/chat/3e',
	'/demo/agenda',
	'/demo/uitleen',
	'/demo/inloggen'
];

const descriptions = {
	nl: 'Een besloten, open-source ontmoetingsplek voor je gebouw, gehost in Europa.',
	en: 'A private, open-source meeting place for your building, hosted in Europe.',
	de: 'Ein geschlossener Open-Source-Treffpunkt für dein Haus, gehostet in Europa.',
	fr: 'Un lieu de rencontre privé et open source pour votre immeuble, hébergé en Europe.',
	es: 'Un lugar de encuentro privado y de código abierto para tu edificio, alojado en Europa.',
	it: 'Un luogo d’incontro privato e open source per il tuo edificio, ospitato in Europa.'
};

// Words that belong to the Dutch interface or the Dutch sample. On an English
// page none of them may appear.
const dutchText = [
	'Voorbeeld',
	'Prikbord',
	'Uitleenhoek',
	'Overzicht',
	'Deze week',
	'Op het prikbord',
	'Afmelden',
	'Ik kom',
	'Alles',
	'Laat zien',
	'Accentkleur',
	'Thema',
	'Automatisch',
	'Licht',
	'Donker',
	'Hoofdmenu',
	'Naar de inhoud',
	'Uitlenen',
	'Dat was het',
	'Nog niemand',
	'Stem wijzigen',
	'Even stemmen',
	'Stemmen',
	'jouw stem',
	'Uitslag',
	'Alle kanalen',
	'Vandaag',
	'Draadje',
	'Antwoorden',
	'Bericht aan',
	'Stuur',
	'Versturen',
	'Titel',
	'Bericht',
	'Vertel meer',
	'Fijn',
	'Reactie',
	'Schrijf iets',
	'Plaatsen',
	'Annuleren',
	'Vastgezet',
	'Te leen',
	'Weggeven',
	'Lenen',
	'Ik wil het',
	'Vraag intrekken',
	'buren',
	'Inloggen',
	'Inloggen met passkey',
	'Inlogscherm',
	'Taal',
	'Over Pantoffel',
	'Welkom thuis',
	'Kijk in je mail',
	'Verder naar het voorbeeld',
	'Ander adres',
	'E-mailadres',
	'Stuur me een inloglink',
	'Gehost in Europa',
	'Alleen functionele cookies',
	'Wat speelt er',
	'Water afgesloten',
	'Borrel op het dak',
	'Schoonmaakdag',
	'Bewonersvergadering',
	'Huisregels',
	'Pakketje',
	'Boormachine',
	'Kinderfietsje',
	'Nieuwe sloten',
	'Hele gebouw',
	'Tuingroep',
	'beheerder',
	'3e verdieping',
	'Meld je aan',
	'Wie heeft er een ladder',
	'Laatste tomaten',
	'zaterdag',
	'zojuist'
];

/** Collects console errors, which is where the browser reports CSP violations. */
function watchErrors(page: Page): string[] {
	const errors: string[] = [];
	page.on('console', (m) => {
		if (m.type() === 'error') errors.push(m.text());
	});
	page.on('pageerror', (e) => errors.push(e.message));
	return errors;
}

async function expectShareTags(
	page: Page,
	lang: 'nl' | 'en' | 'de' | 'fr' | 'es' | 'it',
	baseURL: string | undefined
) {
	const description = descriptions[lang];
	await expect(page.locator('meta[name="description"]')).toHaveCount(1);
	await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description);
	await expect(page.locator('meta[property="og:type"]')).toHaveCount(1);
	await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'website');
	await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
	await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', 'Pantoffel');
	await expect(page.locator('meta[property="og:description"]')).toHaveCount(1);
	await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
		'content',
		description
	);
	await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
	await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
		'content',
		`${baseURL}/og.png`
	);
	await expect(page.locator('meta[property="og:image:width"]')).toHaveCount(1);
	await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200');
	await expect(page.locator('meta[property="og:image:height"]')).toHaveCount(1);
	await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630');
	await expect(page.locator('meta[name="twitter:card"]')).toHaveCount(1);
	await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute(
		'content',
		'summary_large_image'
	);

	// The share tags never name the group, the street or what is on the board.
	const contents = await page
		.locator('meta[content]')
		.evaluateAll((tags) => tags.map((tag) => tag.getAttribute('content') ?? ''));
	for (const content of contents) {
		expect(content).not.toContain('Ahorn 12');
		expect(content).not.toContain('Berlin-Wedding');
		expect(content).not.toContain('Kopernikus');
	}
}

for (const lang of ['nl', 'en', 'de', 'fr', 'es', 'it'] as const) {
	for (const path of pages) {
		test(`${path}?lang=${lang} renders without errors or CSP violations`, async ({
			page,
			baseURL
		}) => {
			const errors = watchErrors(page);
			await page.setViewportSize({ width: 390, height: 844 });
			await page.goto(`${path}?lang=${lang}`);
			await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
			await expect(page.locator('html')).toHaveAttribute('lang', lang);
			await expectShareTags(page, lang, baseURL);

			// Nothing is wider than the phone.
			const overflow = await page.evaluate(
				() => document.documentElement.scrollWidth - document.documentElement.clientWidth
			);
			expect(overflow).toBeLessThanOrEqual(0);

			// Every link inside the demo keeps the chosen language.
			const links = await page
				.locator('a[href]')
				.evaluateAll((anchors) => anchors.map((a) => a.getAttribute('href') ?? ''));
			for (const href of links) {
				if (href.startsWith('#')) continue;
				expect(href, `${path}: ${href}`).toMatch(/[?&]lang=(nl|en|de|fr|es|it)/);
			}

			if (lang !== 'nl') {
				const text = await page.evaluate(() => {
					const attrs = [...document.querySelectorAll('[aria-label],[placeholder],[title]')]
						.map((el) =>
							[
								el.getAttribute('aria-label'),
								el.getAttribute('placeholder'),
								el.getAttribute('title')
							]
								.filter(Boolean)
								.join(' ')
						)
						.join(' ');
					return `${document.title} ${document.body.innerText} ${attrs}`;
				});
				for (const word of dutchText) {
					// The same word in German.
					if (lang === 'de' && ['Alles', 'Automatisch'].includes(word)) continue;
					expect(text, `${path}: ${word}`).not.toContain(word);
				}
			}
			expect(errors).toEqual([]);
		});
	}
}

test('the self-hosted font loads', async ({ page }) => {
	await page.goto('/demo?lang=nl');
	await page.evaluate(() => document.fonts.ready);
	const loaded = await page.evaluate(() =>
		[...document.fonts].some((f) => f.family.includes('Archivo') && f.status === 'loaded')
	);
	expect(loaded).toBe(true);
});

test('the share image is served', async ({ request }) => {
	const response = await request.get('/og.png');
	expect(response.status()).toBe(200);
	expect(response.headers()['content-type']).toContain('image/png');
});

test('the language can be switched in the demo bar and stays on the page', async ({
	page,
	baseURL
}) => {
	await page.goto('/demo/prikbord?lang=nl');
	await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
	await page.getByRole('link', { name: 'EN', exact: true }).click();
	await expect(page).toHaveURL(/\/demo\/prikbord\?lang=en$/);
	await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Notice board');
	await expectShareTags(page, 'en', baseURL);
	await page.getByRole('link', { name: 'NL', exact: true }).click();
	await expect(page).toHaveURL(/\/demo\/prikbord\?lang=nl$/);
	await expect(page.locator('html')).toHaveAttribute('lang', 'nl');
	await expect(page.getByRole('heading', { level: 1 })).toHaveText('Prikbord');
	await expectShareTags(page, 'nl', baseURL);
});

test('a server request in one language does not get the other language', async ({ request }) => {
	const [nl, en] = await Promise.all([request.get('/demo?lang=nl'), request.get('/demo?lang=en')]);
	const [nlHtml, enHtml] = await Promise.all([nl.text(), en.text()]);
	expect(nlHtml).toContain('Wat speelt er');
	expect(nlHtml).not.toContain('What is going on');
	expect(enHtml).toContain('What is going on');
	expect(enHtml).not.toContain('Wat speelt er');
});

test('voting shows the results', async ({ page }) => {
	await page.goto('/demo?lang=nl');
	await page.getByLabel('Ja, met een code').check();
	await page.getByRole('button', { name: 'Stemmen' }).click();
	await expect(page.getByText('jouw stem')).toBeVisible();
	await expect(page.getByText('17 stemmen')).toBeVisible();
});

test('voting shows the results in English', async ({ page }) => {
	await page.goto('/demo?lang=en');
	await page.getByLabel('Yes, with a code').check();
	await page.getByRole('button', { name: 'Vote' }).click();
	await expect(page.getByText('your vote')).toBeVisible();
	await expect(page.getByText('17 votes')).toBeVisible();
});

test('signing up for an event', async ({ page }) => {
	await page.goto('/demo/agenda?lang=nl');
	const event = page.getByRole('article').filter({ hasText: 'Schoonmaakdag' });
	await event.getByRole('button', { name: 'Ik kom' }).click();
	await expect(event.getByRole('button', { name: 'Afmelden' })).toBeVisible();
	await expect(event.getByText(/^Jij en /)).toBeVisible();
});

test('signing up for an event in English', async ({ page }) => {
	await page.goto('/demo/agenda?lang=en');
	const event = page.getByRole('article').filter({ hasText: 'Bike cellar cleaning day' });
	await event.getByRole('button', { name: 'I’m coming' }).click();
	await expect(event.getByRole('button', { name: 'Withdraw' })).toBeVisible();
	await expect(event.getByText('You, Sanne and Sam are coming')).toBeVisible();
});

test('a chat message appears and survives navigation', async ({ page }) => {
	await page.goto('/demo/chat/3e?lang=nl');
	await page.getByLabel('Bericht aan 3e verdieping').fill('Ik breng de pan morgen terug.');
	await page.getByRole('button', { name: 'Versturen' }).click();
	await expect(page.getByText('Ik breng de pan morgen terug.')).toBeVisible();

	await page.getByRole('link', { name: 'Alle kanalen' }).click();
	await expect(page.getByText('Jij: Ik breng de pan morgen terug.')).toBeVisible();
});

test('a chat message appears in English', async ({ page }) => {
	await page.goto('/demo/chat/3e?lang=en');
	await page.getByLabel('Message to 3rd floor').fill('I will bring the pan back tomorrow.');
	await page.getByRole('button', { name: 'Send' }).click();
	await expect(page.getByText('I will bring the pan back tomorrow.')).toBeVisible();

	await page.getByRole('link', { name: 'All channels' }).click();
	await expect(page.getByText('You: I will bring the pan back tomorrow.')).toBeVisible();
	await expect(page).toHaveURL(/\/demo\/chat\?lang=en$/);
});

test('posting on the notice board', async ({ page }) => {
	await page.goto('/demo/prikbord?lang=nl');
	await page.getByRole('button', { name: 'Schrijf iets voor je buren…' }).click();
	await page.getByPlaceholder('Waar gaat het over?').fill('Wie wil er mee naar de markt?');
	await page.getByRole('button', { name: 'Plaatsen' }).click();
	await expect(page.getByRole('heading', { name: 'Wie wil er mee naar de markt?' })).toBeVisible();
});

test('posting on the notice board in English', async ({ page }) => {
	await page.goto('/demo/prikbord?lang=en');
	await page.getByRole('button', { name: 'Write something for your neighbours…' }).click();
	await page.getByPlaceholder('What is it about?').fill('Who wants to join the market?');
	await page.getByRole('button', { name: 'Post' }).click();
	await expect(page.getByRole('heading', { name: 'Who wants to join the market?' })).toBeVisible();
});

test('the accent and theme can be changed and are remembered', async ({ page }) => {
	await page.goto('/demo?lang=nl');
	await page.locator('label[data-swatch="pruim"]').click();
	await page.getByLabel('Thema').selectOption('dark');
	await expect(page.locator('html')).toHaveAttribute('data-accent', 'pruim');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');

	await page.reload();
	await expect(page.locator('html')).toHaveAttribute('data-accent', 'pruim');
	await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('the menu marks the open page, also before JavaScript runs', async ({ request }) => {
	const html = await (await request.get('/demo/uitleen?lang=nl')).text();
	// Once in the tab bar and once in the sidebar.
	expect(html.match(/aria-current="page"/g)).toHaveLength(2);
});

test('mobile shows the tab bar, desktop the sidebar', async ({ page }) => {
	await page.setViewportSize({ width: 390, height: 844 });
	await page.goto('/demo?lang=nl');
	const tabs = page.locator('nav.tabs');
	await expect(tabs).toBeVisible();
	await tabs.getByRole('link', { name: 'Prikbord' }).click();
	await expect(page).toHaveURL(/\/demo\/prikbord\?lang=nl$/);

	await page.setViewportSize({ width: 1280, height: 860 });
	await expect(tabs).toBeHidden();
	await expect(page.locator('aside.side')).toBeVisible();
});

test('an unknown chat channel is a 404', async ({ request }) => {
	for (const lang of ['nl', 'en']) {
		const response = await request.get(`/demo/chat/bestaat-niet?lang=${lang}`);
		expect(response.status()).toBe(404);
	}
});
