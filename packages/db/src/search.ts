// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** The longest search text that is looked at; the forms allow no more. */
export const SEARCH_MAX = 100;

/**
 * The pattern for an `ILIKE` that looks for the text anywhere. Backslash, `%`
 * and `_` in what was typed are literal, not wildcards.
 */
export function likePattern(term: string): string {
	const text = term.normalize('NFC').trim().slice(0, SEARCH_MAX);
	return `%${text.replace(/[\\%_]/g, '\\$&')}%`;
}
