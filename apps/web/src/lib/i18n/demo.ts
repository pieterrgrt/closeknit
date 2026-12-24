// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the demo, in Dutch and English; see login.ts. */

import type { Accent, ItemKind } from '#lib/demo/data.js';
import { joinNames } from '#lib/demo/format.js';
import type { Lang } from './login.js';

const nl = {
	all: 'Alles',
	filter: 'Laat zien',
	accents: {
		groen: 'Groen',
		blauw: 'Blauw',
		baksteen: 'Baksteen',
		pruim: 'Pruim',
		oker: 'Oker'
	} as Record<Accent, string>,
	itemTags: { lenen: 'Te leen', weggeven: 'Weggeven' } as Record<ItemKind, string>,
	itemAsk: { lenen: 'Lenen', weggeven: 'Ik wil het' } as Record<ItemKind, string>,
	itemMeta: (kind: string, owner: string, unit: string) => `${kind} bij ${owner} · ${unit}`,
	replies: (n: number) => (n === 0 ? 'Reageren' : n === 1 ? '1 reactie' : `${n} reacties`),
	neighbours: (n: number) => `${n} buren`,

	demoBar: {
		label: 'Voorbeeld',
		notStored: 'niets wordt opgeslagen',
		nav: 'Voorbeeld',
		about: 'Over Closeknit',
		signInScreen: 'Inlogscherm',
		accentLabel: 'Accentkleur van de groep',
		theme: 'Thema',
		themes: { system: 'Automatisch', light: 'Licht', dark: 'Donker' }
	},

	frame: {
		skip: 'Naar de inhoud',
		menu: 'Menu',
		mainMenu: 'Hoofdmenu',
		chat: 'Chat',
		foot: 'Closeknit · open source · gehost in Europa',
		nav: {
			overview: 'Overzicht',
			board: 'Prikbord',
			chat: 'Chat',
			agenda: 'Agenda',
			items: 'Uitleenhoek'
		},
		lendingTab: 'Uitlenen'
	},

	overview: {
		title: (group: string) => `Wat speelt er · ${group}`,
		thisWeek: 'Deze week',
		agenda: 'Agenda',
		board: 'Op het prikbord',
		lending: 'Uitleenhoek',
		end1: 'Dat was het voor deze week.',
		end2: 'De samenvatting komt zondag per e-mail.'
	},

	agenda: {
		title: (group: string) => `Agenda · ${group}`,
		heading: 'Agenda',
		lead: 'Wat er in en rond het gebouw gebeurt. Meld je aan, dan weet iedereen wie er komt.'
	},

	event: {
		whoAttending: (names: string[]) =>
			`Jij${names.length ? ` en ${joinNames(names, 'nl')}` : ''} komen`,
		whoOthers: (names: string, one: boolean) => `${names} ${one ? 'komt' : 'komen'}`,
		whoNone: 'Nog niemand aangemeld',
		attend: 'Ik kom',
		withdraw: 'Afmelden'
	},

	poll: {
		heading: 'Even stemmen',
		yourVote: 'jouw stem',
		votes: (n: number) => (n === 1 ? '1 stem' : `${n} stemmen`),
		changeVote: 'Stem wijzigen',
		vote: 'Stemmen',
		resultAfter: 'Uitslag na het stemmen'
	},

	chat: {
		title: (group: string) => `Chat · ${group}`,
		heading: 'Chat',
		lead: 'Een kanaal voor het hele gebouw en een per verdieping of werkgroep.',
		members: (n: number) => `${n} buren`
	},

	channel: {
		title: (name: string, group: string) => `# ${name} · ${group}`,
		back: 'Alle kanalen',
		today: 'Vandaag',
		threadCount: (n: number) =>
			n === 1 ? '1 antwoord in het draadje' : `${n} antwoorden in het draadje`,
		thread: 'Draadje',
		reply: 'Antwoorden',
		replyLabel: 'Antwoord in draadje',
		replyPlaceholder: 'Antwoord in het draadje',
		send: 'Stuur',
		messageTo: (channel: string) => `Bericht aan ${channel}`,
		sendMessage: 'Versturen',
		notFound: 'Dit kanaal bestaat niet'
	},

	board: {
		title: (group: string) => `Prikbord · ${group}`,
		heading: 'Prikbord',
		composeTitle: 'Titel',
		composeTitlePlaceholder: 'Waar gaat het over?',
		composeBody: 'Bericht',
		composeBodyPlaceholder: 'Vertel meer (mag leeg blijven)',
		publish: 'Plaatsen',
		cancel: 'Annuleren',
		prompt: 'Schrijf iets voor je buren…',
		pinned: 'Vastgezet door de beheerder',
		photo: (text: string) => `Foto: ${text}`,
		photoTag: (text: string) => `[foto: ${text}]`,
		justNow: 'zojuist',
		liked: (line: string, oneOther: boolean) => `${line} ${oneOther ? 'vindt' : 'vinden'} dit fijn`,
		like: 'Fijn',
		replyLabel: 'Reactie',
		replyPlaceholder: 'Schrijf een reactie',
		end: 'Je hebt alles van de afgelopen week gezien.'
	},

	lending: {
		title: (group: string) => `Uitleenhoek · ${group}`,
		heading: 'Uitleenhoek',
		lead: 'Lenen en weggeven binnen het gebouw. Zo hoeft niet iedereen een boormachine te hebben.',
		sent: (owner: string) => `${owner} krijgt je vraag en laat het je weten.`,
		withdraw: 'Vraag intrekken'
	},

	login: {
		titleDoc: 'Inloggen · Closeknit',
		language: 'Taal',
		languages: [
			{ code: 'nl', name: 'Nederlands' },
			{ code: 'en', name: 'English' },
			{ code: 'de', name: 'Deutsch' },
			{ code: 'fr', name: 'Français' },
			{ code: 'es', name: 'Español' },
			{ code: 'it', name: 'Italiano' },
			{ code: 'zh', name: '中文（简体）' },
			{ code: 'ja', name: '日本語' }
		],
		invite: (group: string) => `${group} nodigt je uit`,
		heading: 'Welkom thuis.',
		lead: 'Log in om je buren te zien. Geen wachtwoord, geen telefoonnummer.',
		sentHeading: 'Kijk in je mail',
		sentPrefix: 'We stuurden een link naar',
		yourAddress: 'je adres',
		sentSuffix:
			'. Hij is 15 minuten geldig en werkt één keer. Daarna kun je een passkey aanmaken, dan gaat het de volgende keer met je vingerafdruk of gezicht.',
		continue: 'Verder naar het voorbeeld',
		otherAddress: 'Ander adres',
		passkey: 'Inloggen met passkey',
		orEmail: 'of met een link per e-mail',
		email: 'E-mailadres',
		emailPlaceholder: 'naam@voorbeeld.eu',
		send: 'Stuur me een inloglink',
		foot1: 'Gehost in Europa · open source · zonder advertenties',
		foot2: 'Alleen functionele cookies.'
	}
};

const en: typeof nl = {
	all: 'Everything',
	filter: 'Show',
	accents: {
		groen: 'Green',
		blauw: 'Blue',
		baksteen: 'Brick',
		pruim: 'Plum',
		oker: 'Ochre'
	},
	itemTags: { lenen: 'To borrow', weggeven: 'To give away' },
	itemAsk: { lenen: 'Borrow', weggeven: 'I want it' },
	itemMeta: (kind, owner, unit) => `${kind} from ${owner} · ${unit}`,
	replies: (n) => (n === 0 ? 'Reply' : n === 1 ? '1 reply' : `${n} replies`),
	neighbours: (n) => `${n} neighbours`,

	demoBar: {
		label: 'Example',
		notStored: 'nothing is stored',
		nav: 'Example',
		about: 'About Closeknit',
		signInScreen: 'Sign-in screen',
		accentLabel: 'Accent colour of the group',
		theme: 'Theme',
		themes: { system: 'Automatic', light: 'Light', dark: 'Dark' }
	},

	frame: {
		skip: 'Skip to content',
		menu: 'Menu',
		mainMenu: 'Main menu',
		chat: 'Chat',
		foot: 'Closeknit · open source · hosted in Europe',
		nav: {
			overview: 'Overview',
			board: 'Notice board',
			chat: 'Chat',
			agenda: 'Calendar',
			items: 'Lending corner'
		},
		lendingTab: 'Lending'
	},

	overview: {
		title: (group) => `What is going on · ${group}`,
		thisWeek: 'This week',
		agenda: 'Calendar',
		board: 'On the notice board',
		lending: 'Lending corner',
		end1: 'That was it for this week.',
		end2: 'The summary comes by e-mail on Sunday.'
	},

	agenda: {
		title: (group) => `Calendar · ${group}`,
		heading: 'Calendar',
		lead: 'What happens in and around the building. Sign up, then everyone knows who is coming.'
	},

	event: {
		whoAttending: (names) => `${joinNames(['You', ...names], 'en')} are coming`,
		whoOthers: (names, one) => `${names} ${one ? 'is' : 'are'} coming`,
		whoNone: 'Nobody has signed up yet',
		attend: 'I’m coming',
		withdraw: 'Withdraw'
	},

	poll: {
		heading: 'Quick poll',
		yourVote: 'your vote',
		votes: (n) => (n === 1 ? '1 vote' : `${n} votes`),
		changeVote: 'Change vote',
		vote: 'Vote',
		resultAfter: 'Result after voting'
	},

	chat: {
		title: (group) => `Chat · ${group}`,
		heading: 'Chat',
		lead: 'One channel for the whole building and one per floor or working group.',
		members: (n) => `${n} neighbours`
	},

	channel: {
		title: (name, group) => `# ${name} · ${group}`,
		back: 'All channels',
		today: 'Today',
		threadCount: (n) => (n === 1 ? '1 reply in the thread' : `${n} replies in the thread`),
		thread: 'Thread',
		reply: 'Reply',
		replyLabel: 'Reply in the thread',
		replyPlaceholder: 'Reply in the thread',
		send: 'Send',
		messageTo: (channel) => `Message to ${channel}`,
		sendMessage: 'Send',
		notFound: 'This channel does not exist'
	},

	board: {
		title: (group) => `Notice board · ${group}`,
		heading: 'Notice board',
		composeTitle: 'Title',
		composeTitlePlaceholder: 'What is it about?',
		composeBody: 'Message',
		composeBodyPlaceholder: 'Tell more (may be left empty)',
		publish: 'Post',
		cancel: 'Cancel',
		prompt: 'Write something for your neighbours…',
		pinned: 'Pinned by the admin',
		photo: (text) => `Photo: ${text}`,
		photoTag: (text) => `[photo: ${text}]`,
		justNow: 'just now',
		liked: (line, oneOther) => `${line} ${oneOther ? 'likes' : 'like'} this`,
		like: 'Like',
		replyLabel: 'Reply',
		replyPlaceholder: 'Write a reply',
		end: 'You have seen everything from the past week.'
	},

	lending: {
		title: (group) => `Lending corner · ${group}`,
		heading: 'Lending corner',
		lead: 'Lending and giving away within the building. That way not everyone needs to have a drill.',
		sent: (owner) => `${owner} gets your request and will let you know.`,
		withdraw: 'Withdraw request'
	},

	login: {
		titleDoc: 'Sign in · Closeknit',
		language: 'Language',
		languages: [
			{ code: 'nl', name: 'Dutch' },
			{ code: 'en', name: 'English' },
			{ code: 'de', name: 'German' },
			{ code: 'fr', name: 'French' },
			{ code: 'es', name: 'Spanish' },
			{ code: 'it', name: 'Italian' },
			{ code: 'zh', name: 'Chinese (Simplified)' },
			{ code: 'ja', name: 'Japanese' }
		],
		invite: (group) => `${group} invites you`,
		heading: 'Welcome home.',
		lead: 'Sign in to see your neighbours. No password, no phone number.',
		sentHeading: 'Check your e-mail',
		sentPrefix: 'We sent a link to',
		yourAddress: 'your address',
		sentSuffix:
			'. It is valid for 15 minutes and works once. After that you can create a passkey, and then next time it works with your fingerprint or face.',
		continue: 'Continue to the example',
		otherAddress: 'Different address',
		passkey: 'Sign in with a passkey',
		orEmail: 'or with a link by e-mail',
		email: 'E-mail address',
		emailPlaceholder: 'name@example.eu',
		send: 'Send me a sign-in link',
		foot1: 'Hosted in Europe · open source · without ads',
		foot2: 'Only functional cookies.'
	}
};

export const demoText = { nl, en } satisfies Record<Lang, typeof nl>;
