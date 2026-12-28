// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { readFile } from 'node:fs/promises';
import { expect, test, type Page } from '@playwright/test';
import { createGroup, expectNoSideways, groupWithTwo, makeInvite, run, signIn } from './people.ts';

/** The value of a `datetime-local` field some days from now. */
const inDays = (days: number, time: string) =>
	`${new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10)}T${time}`;

/** The day some days after another `YYYY-MM-DD` day. */
const addDays = (day: string, days: number) => {
	const [year, month, date] = day.split('-').map(Number);
	return new Date(Date.UTC(year!, month! - 1, date! + days)).toISOString().slice(0, 10);
};

async function downloadCalendar(page: Page) {
	const pending = page.waitForEvent('download');
	await page.getByRole('link', { name: 'Add to my calendar', exact: true }).click();
	const download = await pending;
	const path = await download.path();
	if (!path) throw new Error('The browser did not save the download');
	return { filename: download.suggestedFilename(), text: await readFile(path, 'utf8') };
}

test('members post activities, sign up and withdraw; the maker calls it off', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'agenda', '/agenda');
	await expect(member.getByText('There is nothing in the calendar.')).toBeVisible();
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Rooftop drinks');
	await member.getByLabel('Start').fill(inDays(3, '19:00'));
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(3, '18:00'));
	await member.getByLabel('Place').fill('Roof');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('alert')).toHaveText('The end must be after the start.');
	await expect(member.getByLabel('Title')).toHaveValue('Rooftop drinks');
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(3, '21:00'));
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Rooftop drinks' })).toBeVisible();
	await expect(member.getByText(/19:00\s*[–-]\s*21:00/)).toBeVisible();
	await expectNoSideways(member);

	await owner.reload();
	await expect(owner.getByText('Nobody has signed up yet')).toBeVisible();
	await expectNoSideways(owner);
	await owner.getByRole('link', { name: 'Rooftop drinks' }).click();
	await owner.getByRole('button', { name: 'Maybe' }).click();
	await expect(owner.getByRole('button', { name: 'Maybe' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);
	await owner.getByRole('button', { name: 'I’m coming' }).click();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	await member.reload();
	await expect(member.getByRole('listitem').filter({ hasText: 'Olga' })).toBeVisible();
	await owner.getByRole('button', { name: 'Withdraw' }).click();
	await expect(owner.getByRole('heading', { name: /^Who is coming/ })).toHaveCount(0);

	await member.locator('summary', { hasText: 'Cancel it' }).click();
	await member.getByRole('button', { name: 'Cancel it' }).click();
	await expect(member.getByText('Cancelled', { exact: true })).toBeVisible();
	await owner.reload();
	await expect(owner.getByRole('button', { name: 'I’m coming' })).toHaveCount(0);
	// The maker deletes their own activity without reasons.
	await member.reload();
	await member.getByText('Delete activity').click();
	await member.getByRole('button', { name: 'Delete', exact: true }).click();
	await expect(member.getByText('There is nothing in the calendar.')).toBeVisible();
	expect((await owner.reload())?.status()).toBe(404);
});

test('an activity can be edited by its maker only, keeps answers and says it was edited', async ({
	browser
}) => {
	test.setTimeout(60_000);
	const [owner, member] = await groupWithTwo(browser, 'verzetten', '/agenda');
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Dakborrel');
	await member.getByLabel('Start').fill(inDays(3, '19:00'));
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(3, '21:00'));
	await member.getByLabel('Place').fill('Dak');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Dakborrel' })).toBeVisible();
	const address = member.url();

	await owner.reload();
	await owner.getByRole('link', { name: 'Dakborrel' }).click();
	await owner.waitForURL(/\/agenda\/[0-9a-f-]{36}/);
	await expect(owner.locator('summary', { hasText: 'Edit' })).toHaveCount(0);
	await owner.getByRole('button', { name: 'I’m coming' }).click();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();

	await member.goto(address);
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(1);
	await member.locator('summary', { hasText: 'Edit' }).click();
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	await member.getByLabel('Title').fill('Dakborrel met muziek');
	await member.getByLabel('Start').fill(inDays(4, '18:30'));
	await member.getByRole('textbox', { name: /^End/ }).fill(inDays(4, '21:00'));
	await member.getByLabel('Place').fill('Dakterras');
	await member.getByRole('button', { name: 'Save' }).click();
	await expect(
		member.getByRole('heading', { level: 1, name: 'Dakborrel met muziek' })
	).toBeVisible();
	await expect(member.getByText('Dakterras')).toBeVisible();
	await expect(member.getByText(/18:30/)).toBeVisible();
	await expect(member.getByText(/\bedited /i)).toBeVisible();
	await expect(member.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();

	await owner.reload();
	await expect(
		owner.getByRole('heading', { level: 1, name: 'Dakborrel met muziek' })
	).toBeVisible();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	await expect(owner.getByRole('button', { name: 'I’m coming' })).toHaveAttribute(
		'aria-pressed',
		'true'
	);

	await member.locator('summary', { hasText: 'Cancel it' }).click();
	await member.getByRole('button', { name: 'Cancel it' }).click();
	await expect(member.getByText('Cancelled', { exact: true })).toBeVisible();
	await expect(member.locator('summary', { hasText: 'Edit' })).toHaveCount(0);
});

test('an activity for a floor stays on that floor, in Dutch too', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'gang', '/agenda');
	await member.goto(member.url().replace('lang=en', 'lang=nl'));
	await member.getByText('Activiteit toevoegen').click();
	await member.getByLabel('Titel').fill('Gang schilderen');
	await member.getByLabel('Begin').fill(inDays(5, '10:00'));
	await member.getByLabel('Voor', { exact: true }).selectOption('First floor');
	await member.getByRole('button', { name: 'Plaatsen' }).click();
	await expect(member.getByRole('button', { name: 'Ik kom' })).toBeVisible();
	const address = member.url();
	await member.getByRole('link', { name: 'Terug naar de agenda' }).click();
	await member.getByRole('link', { name: 'First floor' }).click();
	await expect(member.getByRole('link', { name: 'Gang schilderen' })).toBeVisible();

	await owner.reload();
	await expect(owner.getByText('There is nothing in the calendar.')).toBeVisible();
	expect((await owner.goto(address))?.status()).toBe(404);
});

test('an activity with a maximum says it is full and still allows maybe', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'maximum', '/agenda');
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Klusdag');
	await member.getByLabel('Start').fill(inDays(3, '10:00'));
	await member.getByLabel('Maximum number of participants').fill('1');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Klusdag' })).toBeVisible();
	await expect(member.getByText('0 of 1 coming')).toBeVisible();
	await member.getByRole('button', { name: 'I’m coming' }).click();
	await expect(member.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	await expect(member.getByText('1 of 1 coming')).toBeVisible();
	await expect(member.getByText('Full', { exact: true })).toBeVisible();
	// Who already comes can keep the answer; a second member sees it is full.
	await owner.reload();
	await owner.getByRole('link', { name: 'Klusdag' }).click();
	await expect(owner.getByText('1 of 1 coming')).toBeVisible();
	await expect(owner.getByText('Full', { exact: true })).toBeVisible();
	await expect(owner.getByRole('button', { name: 'I’m coming' })).toBeDisabled();
	await expect(owner.getByText('There is no room left.')).toBeVisible();
	await expectNoSideways(owner);
	await owner.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(owner);
	await owner.emulateMedia({ colorScheme: 'light' });

	// Maybe stays possible.
	await owner.getByRole('button', { name: 'Maybe' }).click();
	await expect(owner.getByRole('heading', { name: 'Maybe (1)' })).toBeVisible();
	await expect(owner.getByRole('button', { name: 'I’m coming' })).toBeDisabled();
});

test('a member puts an activity in their calendar; others get 404', async ({ browser }) => {
	const [owner, member] = await groupWithTwo(browser, 'ics', '/agenda');
	const group = new URL(member.url()).origin;
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Rooftop drinks');
	await member.getByLabel('Start').fill(inDays(3, '19:00'));
	await member.getByLabel('Place').fill('Roof');
	await member.getByLabel('Description').fill('Bring a glass.');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Rooftop drinks' })).toBeVisible();
	const wholeGroup = new URL(member.url()).pathname.split('/').pop()!;

	const { filename, text } = await downloadCalendar(member);
	expect(filename).toBe(`agenda-${wholeGroup}.ics`);
	expect(text.endsWith('END:VCALENDAR\r\n')).toBe(true);
	const lines = text.replace(/\r\n /g, '').split('\r\n');
	expect(lines.slice(0, 2)).toEqual(['BEGIN:VCALENDAR', 'VERSION:2.0']);
	expect(lines).toContain(`UID:${wholeGroup}@ics-${run}.closeknit.localhost`);
	expect(lines).toContain('SUMMARY:Rooftop drinks');
	expect(lines).toContain('LOCATION:Roof');
	expect(lines).toContain('DESCRIPTION:Bring a glass.');
	expect(lines).toContainEqual(expect.stringMatching(/^DTSTART:\d{8}T\d{6}Z$/));
	expect(lines).toContainEqual(expect.stringMatching(/^DTEND:\d{8}T\d{6}Z$/));

	// An activity for a floor stays closed to the owner, another floor and another group.
	await member.getByRole('link', { name: 'Back to the calendar' }).click();
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Painting the hallway');
	await member.getByLabel('Start').fill(inDays(4, '10:00'));
	await member.getByLabel('For', { exact: true }).selectOption('First floor');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(
		member.getByRole('heading', { level: 1, name: 'Painting the hallway' })
	).toBeVisible();
	const onFloor = new URL(member.url()).pathname.split('/').pop()!;
	const address = `/agenda/${onFloor}/agenda.ics?lang=en`;
	await expect(member.getByRole('link', { name: 'Add to my calendar' })).toBeVisible();
	expect((await owner.goto(`${group}${address}`))?.status()).toBe(404);

	await owner.goto(`${group}/agenda?lang=en`);
	const invitation = await makeInvite(owner);
	const otherFloor = await signIn(browser, 'ics-sam', new URL(invitation).pathname);
	await otherFloor.getByLabel('Your name').fill('Sam');
	await otherFloor.getByLabel('Your floor').selectOption('Ground floor');
	await otherFloor.getByRole('button', { name: 'Join' }).click();
	await expect(otherFloor.getByRole('heading', { name: /^You are in/ })).toBeVisible();
	expect((await otherFloor.goto(`${group}${address}`))?.status()).toBe(404);

	const outsider = await signIn(browser, 'ics-buiten');
	await createGroup(outsider, `Naast ${run}`, false);
	const outsiderGroup = new URL(outsider.url()).origin;
	expect((await outsider.goto(`${outsiderGroup}${address}`))?.status()).toBe(404);
});

test('a member subscribes with a personal link that works without signing in and can be renewed', async ({
	browser
}) => {
	test.setTimeout(90_000);
	const [, member] = await groupWithTwo(browser, 'abonneren', '/agenda');

	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Rooftop drinks');
	await member.getByLabel('Start').fill(inDays(3, '19:00'));
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Rooftop drinks' })).toBeVisible();
	await member.getByRole('link', { name: 'Back to the calendar' }).click();

	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Painting the hallway');
	await member.getByLabel('Start').fill(inDays(4, '10:00'));
	await member.getByLabel('For', { exact: true }).selectOption('First floor');
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(
		member.getByRole('heading', { level: 1, name: 'Painting the hallway' })
	).toBeVisible();
	await member.getByRole('link', { name: 'Back to the calendar' }).click();

	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Called off');
	await member.getByLabel('Start').fill(inDays(5, '10:00'));
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Called off' })).toBeVisible();
	await member.locator('summary', { hasText: 'Cancel it' }).click();
	await member.getByRole('button', { name: 'Cancel it' }).click();
	await expect(member.getByText('Cancelled', { exact: true })).toBeVisible();
	await member.getByRole('link', { name: 'Back to the calendar' }).click();

	await member.locator('summary', { hasText: 'Subscribe' }).click();
	await expect(
		member.getByText('Anyone with this link can see the group’s calendar, also without signing in.')
	).toBeVisible();
	await member.getByRole('button', { name: 'Make a link', exact: true }).click();
	const linkField = member.getByLabel('Link to the calendar');
	await expect(linkField).toBeVisible();
	const firstLink = await linkField.inputValue();
	const parsed = new URL(firstLink);
	expect(parsed.origin).toBe(new URL(member.url()).origin);
	expect(parsed.pathname).toMatch(/^\/agenda\/abonnement\/[A-Za-z0-9_-]{32,}\.ics$/);
	await expect(member.getByRole('button', { name: 'Copy link', exact: true })).toBeVisible();
	await expect(member.getByRole('button', { name: 'Make a new link', exact: true })).toBeVisible();
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });

	const anonymous = await browser.newContext({
		extraHTTPHeaders: { 'x-forwarded-proto': 'http' }
	});
	try {
		const response = await anonymous.request.get(firstLink);
		expect(response.status()).toBe(200);
		expect(response.headers()['cache-control']).toBe('private, no-store');
		expect(response.headers()['content-type']).toContain('text/calendar');
		const text = await response.text();
		expect(text.replace(/\r\n /g, '')).toContain('SUMMARY:Rooftop drinks');
		expect(text.replace(/\r\n /g, '')).toContain('SUMMARY:Painting the hallway');
		expect(text).not.toContain('Called off');
		// An unknown token gives 404.
		expect(
			(await anonymous.request.get(`${parsed.origin}/agenda/abonnement/unknown.ics`)).status()
		).toBe(404);
	} finally {
		await anonymous.close();
	}

	await member.getByRole('button', { name: 'Make a new link', exact: true }).click();
	await expect(linkField).not.toHaveValue(firstLink);
	const secondLink = await linkField.inputValue();
	expect(secondLink).not.toBe(firstLink);

	const afterRenewal = await browser.newContext({
		extraHTTPHeaders: { 'x-forwarded-proto': 'http' }
	});
	try {
		expect((await afterRenewal.request.get(firstLink)).status()).toBe(404);
		const response = await afterRenewal.request.get(secondLink);
		expect(response.status()).toBe(200);
		const text = await response.text();
		expect(text.replace(/\r\n /g, '')).toContain('SUMMARY:Rooftop drinks');
		expect(text.replace(/\r\n /g, '')).toContain('SUMMARY:Painting the hallway');
	} finally {
		await afterRenewal.close();
	}
});

test('a repeated activity fills the calendar and its maker cancels the whole series', async ({
	browser
}) => {
	const [owner, member] = await groupWithTwo(browser, 'reeks', '/agenda');
	await member.getByText('Add an activity').click();
	await member.getByLabel('Title').fill('Buurtlunch');
	const start = inDays(3, '19:00');
	const startDay = start.slice(0, 10);
	await member.getByLabel('Start').fill(start);
	await member.getByLabel('Place').fill('Binnentuin');
	await member.getByLabel('Repeats').selectOption('1');
	await expect(member.getByLabel('Until')).toBeVisible();
	await member.getByLabel('Until').fill(addDays(startDay, -1));
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('alert')).toHaveText(
		'Choose an end date from the start, within a year and at most 26 times.'
	);
	await expect(member.getByLabel('Title')).toHaveValue('Buurtlunch');
	await member.emulateMedia({ colorScheme: 'dark' });
	await expectNoSideways(member);
	await member.emulateMedia({ colorScheme: 'light' });
	await expectNoSideways(member);

	await member.getByLabel('Until').fill(addDays(startDay, 21));
	await member.getByRole('button', { name: 'Post' }).click();
	await expect(member.getByRole('heading', { level: 1, name: 'Buurtlunch' })).toBeVisible();
	await expect(member.getByText('Part of a series of 4', { exact: true })).toBeVisible();
	const detail = member.url();
	const agenda = `${new URL(detail).origin}/agenda?lang=en`;

	// The group owner sees the series, but only its maker may cancel it whole.
	await owner.goto(detail);
	await expect(owner.getByText('Part of a series of 4', { exact: true })).toBeVisible();
	await expect(owner.getByText('Cancel whole series')).toHaveCount(0);
	await owner.getByRole('button', { name: 'I’m coming' }).click();
	await expect(owner.getByRole('heading', { name: 'Who is coming (1)' })).toBeVisible();
	await owner.goto(agenda);
	await expect(owner.getByRole('link', { name: 'Buurtlunch', exact: true })).toHaveCount(4);
	// An answer counts for one activity only.
	await owner.getByRole('link', { name: 'Buurtlunch', exact: true }).nth(1).click();
	await expect(owner.getByRole('heading', { level: 1, name: 'Buurtlunch' })).toBeVisible();
	await expect(owner.getByRole('heading', { name: /^Who is coming/ })).toHaveCount(0);

	await member.locator('summary', { hasText: 'Cancel whole series' }).click();
	await member.getByRole('button', { name: 'Cancel whole series' }).click();
	await expect(member.getByText('Cancelled', { exact: true })).toBeVisible();
	await owner.reload();
	await expect(owner.getByText('Cancelled', { exact: true })).toBeVisible();
	await member.goto(agenda);
	await expect(member.getByText('Cancelled', { exact: true })).toHaveCount(4);
	await expectNoSideways(member);
});
