// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Moments as people type them, in the time of Europe/Amsterdam. */

const TIME_ZONE = 'Europe/Amsterdam';

const parts = new Intl.DateTimeFormat('en-GB', {
	timeZone: TIME_ZONE,
	hourCycle: 'h23',
	year: 'numeric',
	month: '2-digit',
	day: '2-digit',
	hour: '2-digit',
	minute: '2-digit'
});

/** The value a `datetime-local` field shows for a moment: `2026-12-31T20:00`. */
export function toLocalInput(date: Date): string {
	const p = Object.fromEntries(parts.formatToParts(date).map(({ type, value }) => [type, value]));
	return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

/**
 * The moment behind the value of a `datetime-local` field, or null if it is none.
 * An hour skipped when summer time starts does not exist and gives null; of the
 * hour that comes twice when it ends, the first one counts.
 */
export function parseLocalInput(value: unknown): Date | null {
	const match =
		typeof value === 'string' && /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::00(?:\.0+)?)?$/.exec(value);
	if (!match) return null;
	const local = match[1]!;
	const utc = Date.parse(`${local}Z`);
	if (Number.isNaN(utc)) return null;
	// Amsterdam is one or two hours ahead of UTC.
	for (const hours of [2, 1]) {
		const date = new Date(utc - hours * 60 * 60 * 1000);
		if (toLocalInput(date) === local) return date;
	}
	return null;
}
