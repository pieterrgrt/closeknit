// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the reactions under a message, in Dutch, English, German and French; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	group: 'Reacties',
	thumb: 'Duim',
	heart: 'Hartje',
	/** The label of a button: what it is, how many, and whether it is yours. */
	label: (kind: string, n: number, mine: boolean) =>
		`${kind}, ${n === 1 ? '1 keer' : `${n} keer`}${mine ? ', jouw reactie' : ''}`,
	errors: {
		tooFast: 'Je hebt veel reacties gegeven in korte tijd. Probeer het zo opnieuw.',
		notAllowed: 'Reageren kan hier niet (meer).'
	}
};

const en: typeof nl = {
	group: 'Reactions',
	thumb: 'Thumbs up',
	heart: 'Heart',
	label: (kind, n, mine) =>
		`${kind}, ${n === 1 ? '1 time' : `${n} times`}${mine ? ', your reaction' : ''}`,
	errors: {
		tooFast: 'You have reacted a lot in a short time. Try again in a moment.',
		notAllowed: 'You cannot react here (any more).'
	}
};

const de: typeof nl = {
	group: 'Reaktionen',
	thumb: 'Daumen hoch',
	heart: 'Herz',
	label: (kind, n, mine) =>
		`${kind}, ${n === 1 ? '1-mal' : `${n}-mal`}${mine ? ', deine Reaktion' : ''}`,
	errors: {
		tooFast: 'Du hast in kurzer Zeit sehr oft reagiert. Versuche es gleich noch einmal.',
		notAllowed: 'Hier kannst du (nicht mehr) reagieren.'
	}
};

const fr: typeof nl = {
	group: 'Réactions',
	thumb: 'Pouce levé',
	heart: 'Cœur',
	label: (kind, n, mine) =>
		`${kind}, ${n === 1 ? '1 fois' : `${n} fois`}${mine ? ', votre réaction' : ''}`,
	errors: {
		tooFast: 'Vous avez réagi très souvent en peu de temps. Réessayez dans un instant.',
		notAllowed: 'Vous ne pouvez pas (ou plus) réagir ici.'
	}
};

export const reactionText: Record<Lang, typeof nl> = { nl, en, de, fr };
