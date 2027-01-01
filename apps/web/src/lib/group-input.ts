// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Checks on what people type when they make or join a group, or write in one. */

export const LIMITS = {
	name: 80,
	displayName: 60,
	unit: 20,
	floor: 60,
	floors: 60,
	postTitle: 120,
	postBody: 5000,
	comment: 2000,
	chatMessage: 2000,
	reportExplanation: 2000,
	decisionReason: 2000,
	eventTitle: 120,
	eventDescription: 2000,
	eventLocation: 120,
	eventCapacity: 500,
	pollQuestion: 200,
	pollOption: 80,
	pollOptions: 8,
	itemTitle: 100,
	itemDescription: 1000,
	itemMessage: 300,
	buildingText: 4000,
	contactName: 100,
	contactMessage: 5000,
	noticeLocation: 500,
	noticeExplanation: 5000,
	search: 100
} as const;

/** Addresses that are ours, or that people would take for ours. */
const RESERVED = new Set(
	(
		'www mail smtp imap pop mx ns ns1 ns2 ftp api app admin beheer root webmaster postmaster ' +
		'hostmaster abuse security support help hulp info contact status blog docs demo test staging ' +
		'dev cdn static assets media login inloggen account accounts auth closeknit pantoffel groepen groups ' +
		'groep group uitnodiging invite privacy voorwaarden terms billing betalen autoconfig ' +
		'autodiscover mta-sts melden'
	).split(' ')
);

/** What someone looks for: one line, at most a hundred characters; empty means no search. */
export function cleanSearch(value: unknown): string {
	if (typeof value !== 'string') return '';
	return value
		.normalize('NFC')
		.replace(/[\p{Cc}\p{Zl}\p{Zp}]+/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim()
		.slice(0, LIMITS.search);
}

/** One line of text without control characters; null if empty or too long. */
export function cleanLine(value: unknown, max: number): string | null {
	if (typeof value !== 'string') return null;
	const text = value
		.normalize('NFC')
		.replace(/[\p{Cc}\p{Zl}\p{Zp}‪-‮⁦-⁩]+/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim();
	return text === '' || text.length > max ? null : text;
}

/**
 * Text of several lines, without control characters and with at most one empty
 * line in a row. Empty text stays an empty string; null if it is too long.
 */
export function cleanText(value: unknown, max: number): string | null {
	if (typeof value !== 'string') return '';
	const text = value
		.normalize('NFC')
		.replace(/\r\n?|[\p{Zl}\p{Zp}]/gu, '\n')
		.replace(/[^\P{Cc}\n\t]|[\u202a-\u202e\u2066-\u2069]/gu, '')
		.replace(/[^\S\n]+\n/g, '\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();
	return text.length > max ? null : text;
}

/** Letters that do not come apart into a plain letter and an accent. */
const LETTERS: Record<string, string> = { ß: 'ss', æ: 'ae', œ: 'oe', ø: 'o', ł: 'l' };

/** A name turned into an address: `Café Oost 12` becomes `cafe-oost-12`. */
export function slugify(name: string): string {
	return name
		.normalize('NFKD')
		.replace(/\p{M}/gu, '')
		.toLowerCase()
		.replace(/[ßæœøł]/g, (letter) => LETTERS[letter]!)
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '')
		.slice(0, 40)
		.replace(/-+$/, '');
}

export type SlugProblem = 'slugFormat' | 'slugReserved';

/** What is wrong with an address, or null. Three to forty characters, as in the database. */
export function checkSlug(slug: string): SlugProblem | null {
	// No double hyphens: `xn--` would make a label mean something else.
	if (!/^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$/.test(slug) || slug.includes('--')) return 'slugFormat';
	return RESERVED.has(slug) ? 'slugReserved' : null;
}

/** One floor per line, without empty lines and doubles; null if a line is too long or there are too many. */
export function parseFloors(value: unknown): string[] | null {
	if (typeof value !== 'string') return [];
	const lines = value.split(/\r?\n/).filter((line) => line.trim() !== '');
	const floors = lines.map((line) => cleanLine(line, LIMITS.floor));
	if (floors.some((f) => f === null)) return null;
	const unique = [...new Set(floors as string[])];
	return unique.length > LIMITS.floors ? null : unique;
}

/** Two to eight different answers, one per line; null if it is not that. */
export function parseOptions(value: unknown): string[] | null {
	if (typeof value !== 'string') return null;
	const lines = value.split(/\r?\n/).filter((line) => line.trim() !== '');
	const options = lines.map((line) => cleanLine(line, LIMITS.pollOption));
	if (options.some((o) => o === null)) return null;
	const unique = [...new Set(options as string[])];
	return unique.length === options.length &&
		unique.length >= 2 &&
		unique.length <= LIMITS.pollOptions
		? unique
		: null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;

export function parseId(value: unknown): string | null {
	return typeof value === 'string' && UUID.test(value) ? value : null;
}

/** An optional maximum number of people, 1 to 500; null when empty, undefined when not that. */
export function parseCapacity(value: unknown): number | null | undefined {
	if (value === null || value === undefined) return null;
	if (typeof value !== 'string') return undefined;
	const text = value.trim();
	if (text === '') return null;
	if (!/^[0-9]+$/.test(text)) return undefined;
	const number = Number(text);
	return number >= 1 && number <= LIMITS.eventCapacity ? number : undefined;
}
