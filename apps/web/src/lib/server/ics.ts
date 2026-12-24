// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * An activity as an iCalendar file (RFC 5545), so a phone's calendar app can
 * put it in the agenda with one tap.
 */

export interface IcsActivity {
	id: string;
	title: string;
	description: string;
	location: string;
	startsAt: Date;
	endsAt: Date | null;
	canceled: boolean;
}

/** A moment in UTC as RFC 5545 writes it: `20270115T140000Z`. */
function utc(date: Date): string {
	return date
		.toISOString()
		.replace(/[-:]/g, '')
		.replace(/\.\d{3}Z$/, 'Z');
}

/** Text property values escape backslash, comma, semicolon and line breaks. */
function escapeText(text: string): string {
	return text
		.replace(/\\/g, '\\\\')
		.replace(/;/g, '\\;')
		.replace(/,/g, '\\,')
		.replace(/\r\n|\r|\n/g, '\\n');
}

const encoder = new TextEncoder();
const MAX_OCTETS = 75;

/** Breaks a content line at 75 bytes without splitting a character; continuations start with a space. */
function fold(line: string): string {
	if (encoder.encode(line).length <= MAX_OCTETS) return line;
	const parts: string[] = [];
	let part = '';
	let octets = 0;
	for (const char of line) {
		const size = encoder.encode(char).length;
		if (octets + size > MAX_OCTETS) {
			parts.push(part);
			part = ' ';
			octets = 1;
		}
		part += char;
		octets += size;
	}
	parts.push(part);
	return parts.join('\r\n');
}

/** The `.ics` file for one activity; without an end it lasts an hour from the start. */
export function icsForActivity(activity: IcsActivity, host: string, now = new Date()): string {
	const endsAt = activity.endsAt ?? new Date(activity.startsAt.getTime() + 60 * 60 * 1000);
	const lines = [
		'BEGIN:VCALENDAR',
		'VERSION:2.0',
		'PRODID:-//Aldus Lab and Closeknit contributors//Closeknit//EN',
		'BEGIN:VEVENT',
		`UID:${activity.id}@${host}`,
		`DTSTAMP:${utc(now)}`,
		`DTSTART:${utc(activity.startsAt)}`,
		`DTEND:${utc(endsAt)}`,
		`SUMMARY:${escapeText(activity.title)}`,
		...(activity.location ? [`LOCATION:${escapeText(activity.location)}`] : []),
		...(activity.description ? [`DESCRIPTION:${escapeText(activity.description)}`] : []),
		...(activity.canceled ? ['STATUS:CANCELLED'] : []),
		'END:VEVENT',
		'END:VCALENDAR'
	];
	return `${lines.map(fold).join('\r\n')}\r\n`;
}
