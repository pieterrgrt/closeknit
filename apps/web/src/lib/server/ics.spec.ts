// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { icsForActivity, icsForFeed, type IcsActivity } from './ics.ts';

const now = new Date('2027-01-01T09:30:00Z');

const base: IcsActivity = {
	id: '11111111-2222-3333-4444-555555555555',
	title: 'Rooftop drinks',
	description: 'Bring a glass.',
	location: 'Roof',
	startsAt: new Date('2027-01-15T18:00:00Z'),
	endsAt: null,
	canceled: false
};

const lines = (ics: string) => ics.split('\r\n').slice(0, -1);

describe('icsForActivity', () => {
	it('writes one event in UTC with CRLF line endings and the host in the UID', () => {
		const ics = icsForActivity(base, 'hof.pantoffel.app', now);
		expect(ics.endsWith('\r\n')).toBe(true);
		expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
		const all = lines(ics);
		expect(all.slice(0, 4)).toEqual([
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			expect.stringMatching(/^PRODID:/),
			'BEGIN:VEVENT'
		]);
		expect(all).toContain('UID:11111111-2222-3333-4444-555555555555@hof.pantoffel.app');
		expect(all).toContain('DTSTAMP:20270101T093000Z');
		expect(all).toContain('DTSTART:20270115T180000Z');
		expect(all).toContain('SUMMARY:Rooftop drinks');
		expect(all).toContain('LOCATION:Roof');
		expect(all).toContain('DESCRIPTION:Bring a glass.');
		expect(all).not.toContainEqual(expect.stringMatching(/^STATUS:/));
		expect(all.slice(-2)).toEqual(['END:VEVENT', 'END:VCALENDAR']);
	});

	it('gives an hour from the start when there is no end, and uses the end when there is one', () => {
		expect(lines(icsForActivity(base, 'hof', now))).toContain('DTEND:20270115T190000Z');
		const withEnd = icsForActivity(
			{
				...base,
				startsAt: new Date('2027-07-01T20:00:00+02:00'),
				endsAt: new Date('2027-07-01T23:30:00+02:00')
			},
			'hof',
			now
		);
		expect(lines(withEnd)).toContain('DTSTART:20270701T180000Z');
		expect(lines(withEnd)).toContain('DTEND:20270701T213000Z');
	});

	it('escapes commas, semicolons, backslashes and line breaks in text', () => {
		const ics = icsForActivity(
			{
				...base,
				title: 'Save the date; bring snacks, wine\\ and a note',
				location: 'Roof, floor 1; pin',
				description: 'Line one\nLine two\r\nLine three'
			},
			'hof',
			now
		);
		const all = lines(ics);
		expect(all).toContain('SUMMARY:Save the date\\; bring snacks\\, wine\\\\ and a note');
		expect(all).toContain('LOCATION:Roof\\, floor 1\\; pin');
		expect(all).toContain('DESCRIPTION:Line one\\nLine two\\nLine three');
	});

	it('leaves out a location and description that are empty', () => {
		const all = lines(icsForActivity({ ...base, location: '', description: '' }, 'hof', now));
		expect(all.some((l) => l.startsWith('LOCATION:'))).toBe(false);
		expect(all.some((l) => l.startsWith('DESCRIPTION:'))).toBe(false);
	});

	it('folds lines over 75 bytes on character boundaries and starts continuations with a space', () => {
		const title = `Feest 🎉 ${'lang '.repeat(40)}einde`;
		const ics = icsForActivity({ ...base, title }, 'hof', now);
		const all = lines(ics);
		for (const line of all) expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75);
		const unfolded = all.join('\r\n').replace(/\r\n /g, '');
		expect(unfolded.split('\r\n')).toContain(`SUMMARY:${title}`);
		expect(all.some((l) => l.startsWith(' '))).toBe(true);
		expect(ics.includes('\uFFFD')).toBe(false);
	});

	it('marks a cancelled activity as cancelled', () => {
		const ics = icsForActivity({ ...base, canceled: true }, 'hof', now);
		expect(lines(ics)).toContain('STATUS:CANCELLED');
	});
});

describe('icsForFeed', () => {
	it('writes a calendar with one event for each activity, in order', () => {
		const second: IcsActivity = {
			...base,
			id: 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee',
			title: 'Coffee',
			location: '',
			description: '',
			startsAt: new Date('2027-02-01T09:00:00Z')
		};
		const ics = icsForFeed([base, second], 'hof.pantoffel.app', now);
		expect(ics.endsWith('\r\n')).toBe(true);
		expect(ics.replace(/\r\n/g, '')).not.toMatch(/[\r\n]/);
		const all = lines(ics);
		expect(all.slice(0, 3)).toEqual([
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			expect.stringMatching(/^PRODID:/)
		]);
		expect(all.filter((line) => line === 'BEGIN:VEVENT')).toHaveLength(2);
		expect(all.filter((line) => line === 'END:VEVENT')).toHaveLength(2);
		expect(all.indexOf(`UID:${base.id}@hof.pantoffel.app`)).toBeLessThan(
			all.indexOf(`UID:${second.id}@hof.pantoffel.app`)
		);
		expect(all).toContain('SUMMARY:Rooftop drinks');
		expect(all).toContain('SUMMARY:Coffee');
		expect(all.slice(-1)).toEqual(['END:VCALENDAR']);
	});

	it('writes an empty calendar when there is nothing to show', () => {
		const all = lines(icsForFeed([], 'hof', now));
		expect(all.slice(0, 3)).toEqual([
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			expect.stringMatching(/^PRODID:/)
		]);
		expect(all.at(-1)).toBe('END:VCALENDAR');
		expect(all).not.toContain('BEGIN:VEVENT');
	});

	it('folds long lines in every event and keeps the events together', () => {
		const long = { ...base, title: `Feest 🎉 ${'lang '.repeat(40)}einde` };
		const ics = icsForFeed([long, { ...long, id: 'other-id', title: 'Kort' }], 'hof', now);
		for (const line of lines(ics)) {
			expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75);
		}
		const unfolded = lines(ics).join('\r\n').replace(/\r\n /g, '');
		expect(unfolded.split('\r\n')).toContain(`SUMMARY:${long.title}`);
		expect(unfolded.split('\r\n')).toContain('SUMMARY:Kort');
	});
});
