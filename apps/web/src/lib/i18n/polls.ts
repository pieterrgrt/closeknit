// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for polls, in Dutch and English; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	title: 'Peilingen',
	write: 'Peiling maken',
	question: 'Vraag',
	options: 'Antwoorden',
	optionsHint: 'Eén per regel, twee tot acht.',
	multiple: 'Meer dan één antwoord mag',
	closes: 'Sluit op',
	timeHint: 'Tijd in Nederland en Duitsland.',
	optional: 'mag leeg blijven',
	audience: 'Voor',
	everyone: 'Hele groep',
	audienceHint: 'Een peiling voor je verdieping zien alleen de leden van die verdieping.',
	publish: 'Plaatsen',
	secret: 'de uitslag toont aantallen, geen namen',
	filter: 'Laat zien',
	all: 'Alles',
	closed: 'Gesloten',
	empty: 'Er zijn geen open peilingen.',
	older: 'Eerdere peilingen',
	newest: 'Terug naar de open peilingen',
	vote: 'Stemmen',
	changeVote: 'Stem wijzigen',
	resultLater: 'Uitslag na het stemmen',
	severalHint: 'Je mag er meer kiezen.',
	yourVote: 'jouw stem',
	votes: (n: number) => (n === 1 ? '1 stem' : `${n} stemmen`),
	voters: (n: number) => (n === 1 ? '1 persoon stemde' : `${n} mensen stemden`),
	closesAt: (when: string) => `sluit ${when}`,
	isClosed: 'gesloten',
	manage: 'Beheren',
	manageLabel: (question: string) => `peiling: ${question}`,
	close: 'Nu sluiten',
	closeWarning: 'Na het sluiten kan niemand meer stemmen. De uitslag blijft staan.',
	remove: 'Verwijderen',
	removeWarning: 'Bij verwijderen gaan de peiling en de stemmen weg. Terughalen kan niet.',
	errors: {
		question: 'Vul een vraag in van hooguit 200 tekens.',
		options: 'Vul twee tot acht verschillende antwoorden in, elk van hooguit 80 tekens.',
		closes: 'Kies een moment dat nog moet komen en hooguit een jaar vooruit ligt.',
		choice: 'Kies eerst een antwoord.',
		tooFast: 'Dat waren er veel in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Dat kan niet (meer).'
	}
};

const en: typeof nl = {
	title: 'Polls',
	write: 'Make a poll',
	question: 'Question',
	options: 'Answers',
	optionsHint: 'One per line, two to eight.',
	multiple: 'More than one answer allowed',
	closes: 'Closes on',
	timeHint: 'Time in the Netherlands and Germany.',
	optional: 'may be left empty',
	audience: 'For',
	everyone: 'Whole group',
	audienceHint: 'A poll for your floor is seen only by the members of that floor.',
	publish: 'Post',
	secret: 'the result shows numbers, no names',
	filter: 'Show',
	all: 'Everything',
	closed: 'Closed',
	empty: 'There are no open polls.',
	older: 'Earlier polls',
	newest: 'Back to the open polls',
	vote: 'Vote',
	changeVote: 'Change vote',
	resultLater: 'Result after voting',
	severalHint: 'You can choose more than one.',
	yourVote: 'your vote',
	votes: (n) => (n === 1 ? '1 vote' : `${n} votes`),
	voters: (n) => (n === 1 ? '1 person voted' : `${n} people voted`),
	closesAt: (when) => `closes ${when}`,
	isClosed: 'closed',
	manage: 'Manage',
	manageLabel: (question) => `poll: ${question}`,
	close: 'Close now',
	closeWarning: 'Nobody can vote after closing. The result stays.',
	remove: 'Delete',
	removeWarning: 'Deleting removes the poll and the votes. This cannot be undone.',
	errors: {
		question: 'Enter a question of at most 200 characters.',
		options: 'Enter two to eight different answers, each of at most 80 characters.',
		closes: 'Choose a moment that is still to come and at most a year ahead.',
		choice: 'Choose an answer first.',
		tooFast: 'That was a lot in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

export const pollText: Record<Lang, typeof nl> = { nl, en };
