// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the notice board, in Dutch and English; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	title: 'Prikbord',
	write: 'Bericht schrijven',
	postTitle: 'Titel',
	postBody: 'Bericht',
	optional: 'mag leeg blijven',
	audience: 'Voor',
	everyone: 'Hele groep',
	audienceHint: 'Iedereen in de groep kan het lezen, ook als het voor één verdieping is.',
	publish: 'Plaatsen',
	filter: 'Laat zien',
	all: 'Alles',
	pinned: 'Vastgezet',
	forFloor: (name: string) => `Voor ${name}`,
	noName: 'Zonder naam',
	unitShort: (unit: string) => `nr. ${unit}`,
	replies: (n: number) => (n === 0 ? 'Reageren' : n === 1 ? '1 reactie' : `${n} reacties`),
	repliesLabel: (title: string) => `bij ${title}`,
	empty: 'Er staat nog niets op het prikbord.',
	emptyFloor: 'Er staat niets voor deze verdieping.',
	older: 'Oudere berichten',
	newest: 'Nieuwste berichten',
	back: 'Terug naar het prikbord',
	comments: 'Reacties',
	reply: 'Reactie',
	noComments: 'Nog geen reacties.',
	pin: 'Vastzetten',
	unpin: 'Losmaken',
	remove: 'Verwijderen',
	removePost: 'Bericht verwijderen',
	removePostWarning: 'Het bericht en de reacties zijn dan weg. Terughalen kan niet.',
	removeComment: (name: string) => `Reactie van ${name} verwijderen`,
	errors: {
		title: 'Vul een titel in van hooguit 120 tekens.',
		body: 'Het bericht mag hooguit 5000 tekens zijn.',
		comment: 'Vul een reactie in van hooguit 2000 tekens.',
		tooFast: 'Je hebt veel geplaatst in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Dat kan niet (meer).'
	}
};

const en: typeof nl = {
	title: 'Notice board',
	write: 'Write a message',
	postTitle: 'Title',
	postBody: 'Message',
	optional: 'may be left empty',
	audience: 'For',
	everyone: 'Whole group',
	audienceHint: 'Everyone in the group can read it, also when it is for one floor.',
	publish: 'Post',
	filter: 'Show',
	all: 'Everything',
	pinned: 'Pinned',
	forFloor: (name) => `For ${name}`,
	noName: 'No name',
	unitShort: (unit) => `no. ${unit}`,
	replies: (n) => (n === 0 ? 'Reply' : n === 1 ? '1 reply' : `${n} replies`),
	repliesLabel: (title) => `to ${title}`,
	empty: 'There is nothing on the notice board yet.',
	emptyFloor: 'There is nothing for this floor.',
	older: 'Older messages',
	newest: 'Newest messages',
	back: 'Back to the notice board',
	comments: 'Replies',
	reply: 'Reply',
	noComments: 'No replies yet.',
	pin: 'Pin',
	unpin: 'Unpin',
	remove: 'Delete',
	removePost: 'Delete message',
	removePostWarning: 'The message and its replies will be gone. This cannot be undone.',
	removeComment: (name) => `Delete the reply by ${name}`,
	errors: {
		title: 'Enter a title of at most 120 characters.',
		body: 'The message can be at most 5000 characters.',
		comment: 'Enter a reply of at most 2000 characters.',
		tooFast: 'You posted a lot in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

export const boardText: Record<Lang, typeof nl> = { nl, en };
