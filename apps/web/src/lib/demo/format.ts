// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Lang } from '#lib/i18n/login.js';

/**
 * "Mira", "Mira en Jonas", "Mira, Jonas en Lena", "Mira, Jonas en 4 anderen".
 * Names instead of counters: the design avoids like counts.
 */
export function joinNames(names: string[], lang: Lang = 'nl', shown = 2): string {
	if (names.length === 0) return '';
	if (names.length === 1) return names[0]!;
	const and = { nl: 'en', en: 'and', de: 'und', fr: 'et', es: 'y', it: 'e' }[lang];
	if (names.length <= shown + 1) {
		return `${names.slice(0, -1).join(', ')} ${and} ${names.at(-1)}`;
	}
	const rest = names.length - shown;
	const one = rest === 1;
	const other = {
		nl: one ? 'ander' : 'anderen',
		en: one ? 'other' : 'others',
		de: one ? 'weitere Person' : 'weitere',
		fr: one ? 'autre' : 'autres',
		es: one ? 'otro' : 'otros',
		it: one ? 'altro' : 'altri'
	}[lang];
	return `${names.slice(0, shown).join(', ')} ${and} ${rest} ${other}`;
}

/** Share of the votes as a whole percentage; 0 when nobody has voted. */
export function percentage(votes: number, total: number): number {
	return total === 0 ? 0 : Math.round((votes / total) * 100);
}
