// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Texts for the home page, in Dutch and English; see login.ts. The page names
 * only what works today. What stands behind the windows is made up and could be
 * a message on the notice board or in a chat; keep it that way.
 */

import type { Lang } from './login.js';

const nl = {
	description: 'Een besloten, open-source ontmoetingsplek voor je gebouw, gehost in Europa.',
	signIn: 'Inloggen',
	yourGroups: 'Je groepen',
	windows: 'Ramen van een voorbeeldhuis',
	example: 'Voorbeeld',
	house: 'Ahorn 12',
	houseNote: 'Een verzonnen huis.',
	tap: 'Tik een raam aan.',
	/** In the order of the letters c, l, o, s, e, k, n, i, t. */
	behind: [
		{ title: 'Ladder te leen, 3 meter', note: 'Lena, vierde verdieping, op het prikbord' },
		{ title: 'Wie heeft er een boormachine?', note: 'Jonas, tweede verdieping, op het prikbord' },
		{ title: 'Borrel op het dak', note: 'Donderdag om 19.00 uur, op het prikbord' },
		{ title: 'Pakketje voor Weber', note: 'Mira, eerste verdieping, in de chat' },
		{ title: 'Fietsenkelder opruimen', note: 'Zaterdag om 10.00 uur, op het prikbord' },
		{ title: 'Wie heeft de keldersleutel?', note: 'Sam, begane grond, in de chat' },
		{ title: 'Water afgesloten', note: 'Dinsdag van 9 tot 12 uur, vastgezet op het prikbord' },
		{ title: 'Kan de muziek iets zachter?', note: 'In de chat van de derde verdieping' },
		{ title: 'Stekjes over', note: 'Sanne, begane grond, op het prikbord' }
	],
	lead: 'Closeknit is een besloten plek voor de mensen in één gebouw, met een prikbord en een chat per verdieping. Alleen leden zien wat er staat.',
	worksHeading: 'Wat er werkt',
	works: [
		['Prikbord', 'Berichten voor het hele gebouw of voor één verdieping, met reacties.'],
		['Chat', 'Eén voor het hele gebouw en één per verdieping.'],
		['Agenda', 'Activiteiten, waar je je voor aanmeldt.'],
		['Peilingen', 'Met een geheime stem: niemand in de groep ziet wat je koos.'],
		['Uitleenhoek', 'Spullen om te lenen of weg te geven.'],
		['Uitnodigen', 'Met een link of een QR-code. Een beheerder kan nieuwe leden eerst goedkeuren.'],
		[
			'Melden',
			'Leden melden een bericht of reactie op het prikbord, beheerders beslissen en geven een reden.'
		],
		['Downloaden', 'Alles wat je zelf invulde, schreef en koos, als bestand.']
	],
	laterHeading: 'Wat er nog niet is',
	later: 'Een e-mail bij iets dringends, en melden zonder account.',
	demoHeading: 'Voorbeeld',
	demo: 'Ahorn 12 om zelf doorheen te klikken. Niets wordt opgeslagen.',
	openDemo: 'Open het voorbeeld',
	sourceHeading: 'Broncode',
	source: 'Closeknit is open source (AGPL-3.0) en wordt in Europa gehost.',
	openSource: 'Broncode op GitHub'
};

const en: typeof nl = {
	description: 'A private, open-source meeting place for your building, hosted in Europe.',
	signIn: 'Sign in',
	yourGroups: 'Your groups',
	windows: 'Windows of an example house',
	example: 'Example',
	house: 'Ahorn 12',
	houseNote: 'A made-up house.',
	tap: 'Tap a window.',
	behind: [
		{ title: 'Ladder to borrow, 3 metres', note: 'Lena, fourth floor, on the notice board' },
		{ title: 'Who has a drill?', note: 'Jonas, second floor, on the notice board' },
		{ title: 'Drinks on the roof', note: 'Thursday at 7 pm, on the notice board' },
		{ title: 'Parcel for Weber', note: 'Mira, first floor, in the chat' },
		{ title: 'Clearing out the bike cellar', note: 'Saturday at 10 am, on the notice board' },
		{ title: 'Who has the cellar key?', note: 'Sam, ground floor, in the chat' },
		{ title: 'Water shut off', note: 'Tuesday from 9 to 12, pinned to the notice board' },
		{ title: 'Could the music go down a bit?', note: 'In the chat of the third floor' },
		{ title: 'Spare cuttings', note: 'Sanne, ground floor, on the notice board' }
	],
	lead: 'Closeknit is a private place for the people in one building, with a notice board and a chat for each floor. Only members see what is there.',
	worksHeading: 'What works',
	works: [
		['Notice board', 'Messages for the whole building or for one floor, with replies.'],
		['Chat', 'One for the whole building and one for each floor.'],
		['Calendar', 'Activities you can sign up for.'],
		['Polls', 'With a secret vote: nobody in the group sees what you chose.'],
		['Lending corner', 'Things to borrow or to give away.'],
		['Inviting', 'With a link or a QR code. An admin can approve new members first.'],
		[
			'Reporting',
			'Members report a message or reply on the notice board, admins decide and give a reason.'
		],
		['Downloading', 'Everything you filled in, wrote and chose yourself, as a file.']
	],
	laterHeading: 'What is not there yet',
	later: 'An e-mail when something is urgent, and reporting without an account.',
	demoHeading: 'Example',
	demo: 'Ahorn 12, to click through yourself. Nothing is stored. The example is in Dutch.',
	openDemo: 'Open the example',
	sourceHeading: 'Source code',
	source: 'Closeknit is open source (AGPL-3.0) and hosted in Europe.',
	openSource: 'Source code on GitHub'
};

export const homeText = { nl, en } satisfies Record<Lang, typeof nl>;
