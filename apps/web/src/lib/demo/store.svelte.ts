// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { demoData, type Accent } from './data';
import type { Lang } from '#lib/i18n/login.js';

function initial(lang: Lang) {
	const content = demoData[lang];
	const state = $state({
		events: structuredClone(content.events),
		posts: structuredClone(content.posts),
		items: structuredClone(content.items),
		channels: structuredClone(content.channels),
		poll: { ...structuredClone(content.poll), voted: null as string | null }
	});
	return state;
}

export type DemoState = ReturnType<typeof initial>;

// One state per language, so a request in English never gets the Dutch sample
// text (or any other mix) on the server. Nothing is mutated on the server,
// where this module only provides the initial render; the browser keeps changes
// while navigating between demo pages.
const states = {
	nl: initial('nl'),
	en: initial('en'),
	de: initial('de'),
	fr: initial('fr'),
	es: initial('es'),
	it: initial('it')
} satisfies Record<Lang, DemoState>;

export function demoFor(lang: Lang): DemoState {
	return states[lang];
}

export type Theme = 'system' | 'light' | 'dark';

/** Viewer preferences for the demo, kept in localStorage. */
export const prefs = $state({ accent: 'groen' as Accent, theme: 'system' as Theme });
