// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the demo, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

import type { Accent, ItemKind } from '#lib/demo/data.js';
import { joinNames } from '#lib/demo/format.js';
import type { Lang } from './login.js';

/** Every language under its own name, whatever the language of the page. */
export const languages = [
	{ code: 'nl', name: 'Nederlands' },
	{ code: 'en', name: 'English' },
	{ code: 'de', name: 'Deutsch' },
	{ code: 'fr', name: 'Français' },
	{ code: 'es', name: 'Español' },
	{ code: 'it', name: 'Italiano' },
	{ code: 'zh', name: '中文（简体）' },
	{ code: 'ja', name: '日本語' }
];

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
		about: 'Over Pantoffel',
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
		foot: 'Pantoffel · open source · gehost in Europa',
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
		titleDoc: 'Inloggen · Pantoffel',
		language: 'Taal',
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
	itemMeta: (kind, owner, unit) => `${kind} · ${owner} · ${unit}`,
	replies: (n) => (n === 0 ? 'Reply' : n === 1 ? '1 reply' : `${n} replies`),
	neighbours: (n) => `${n} neighbours`,

	demoBar: {
		label: 'Example',
		notStored: 'nothing is stored',
		nav: 'Example',
		about: 'About Pantoffel',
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
		foot: 'Pantoffel · open source · hosted in Europe',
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
		composeBodyPlaceholder: 'Add details (optional)',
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
		titleDoc: 'Sign in · Pantoffel',
		language: 'Language',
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

const de: typeof nl = {
	all: 'Alles',
	filter: 'Anzeigen',
	accents: {
		groen: 'Grün',
		blauw: 'Blau',
		baksteen: 'Ziegelrot',
		pruim: 'Pflaume',
		oker: 'Ocker'
	},
	itemTags: { lenen: 'Zu verleihen', weggeven: 'Zu verschenken' },
	itemAsk: { lenen: 'Ausleihen', weggeven: 'Ich nehme es' },
	itemMeta: (kind, owner, unit) => `${kind} · ${owner} · ${unit}`,
	replies: (n) => (n === 0 ? 'Antworten' : n === 1 ? '1 Antwort' : `${n} Antworten`),
	neighbours: (n) => `${n} Leute im Haus`,

	demoBar: {
		label: 'Beispiel',
		notStored: 'nichts wird gespeichert',
		nav: 'Beispiel',
		about: 'Über Pantoffel',
		signInScreen: 'Login-Seite',
		accentLabel: 'Akzentfarbe der Gruppe',
		theme: 'Design',
		themes: { system: 'Automatisch', light: 'Hell', dark: 'Dunkel' }
	},

	frame: {
		skip: 'Zum Inhalt',
		menu: 'Menü',
		mainMenu: 'Hauptmenü',
		chat: 'Chat',
		foot: 'Pantoffel · Open Source · gehostet in Europa',
		nav: {
			overview: 'Übersicht',
			board: 'Pinnwand',
			chat: 'Chat',
			agenda: 'Kalender',
			items: 'Leihecke'
		},
		lendingTab: 'Leihen'
	},

	overview: {
		title: (group) => `Was ist los · ${group}`,
		thisWeek: 'Diese Woche',
		agenda: 'Kalender',
		board: 'An der Pinnwand',
		lending: 'Leihecke',
		end1: 'Das war’s für diese Woche.',
		end2: 'Die Zusammenfassung kommt am Sonntag per E-Mail.'
	},

	agenda: {
		title: (group) => `Kalender · ${group}`,
		heading: 'Kalender',
		lead: 'Was im Haus und drum herum passiert. Melde dich an, dann wissen alle, wer kommt.'
	},

	event: {
		whoAttending: (names) => `Dabei: ${joinNames(['du', ...names], 'de')}`,
		whoOthers: (names, one) => `${names} ${one ? 'kommt' : 'kommen'}`,
		whoNone: 'Noch keine Anmeldungen',
		attend: 'Ich komme',
		withdraw: 'Abmelden'
	},

	poll: {
		heading: 'Kurz abstimmen',
		yourVote: 'deine Stimme',
		votes: (n) => (n === 1 ? '1 Stimme' : `${n} Stimmen`),
		changeVote: 'Stimme ändern',
		vote: 'Abstimmen',
		resultAfter: 'Ergebnis nach dem Abstimmen'
	},

	chat: {
		title: (group) => `Chat · ${group}`,
		heading: 'Chat',
		lead: 'Ein Kanal für das ganze Haus und einer pro Etage oder Arbeitsgruppe.',
		members: (n) => `${n} Leute`
	},

	channel: {
		title: (name, group) => `# ${name} · ${group}`,
		back: 'Alle Kanäle',
		today: 'Heute',
		threadCount: (n) => (n === 1 ? '1 Antwort im Thread' : `${n} Antworten im Thread`),
		thread: 'Thread',
		reply: 'Antworten',
		replyLabel: 'Antwort im Thread',
		replyPlaceholder: 'Im Thread antworten',
		send: 'Senden',
		messageTo: (channel) => `Nachricht an ${channel}`,
		sendMessage: 'Senden',
		notFound: 'Diesen Kanal gibt es nicht'
	},

	board: {
		title: (group) => `Pinnwand · ${group}`,
		heading: 'Pinnwand',
		composeTitle: 'Titel',
		composeTitlePlaceholder: 'Worum geht es?',
		composeBody: 'Nachricht',
		composeBodyPlaceholder: 'Erzähl mehr (kann leer bleiben)',
		publish: 'Veröffentlichen',
		cancel: 'Abbrechen',
		prompt: 'Schreib den anderen im Haus etwas …',
		pinned: 'Von der Verwaltung angeheftet',
		photo: (text) => `Foto: ${text}`,
		photoTag: (text) => `[Foto: ${text}]`,
		justNow: 'gerade eben',
		liked: (line) => `Gefällt mir: ${line}`,
		like: 'Gefällt mir',
		replyLabel: 'Antwort',
		replyPlaceholder: 'Schreib eine Antwort',
		end: 'Du hast alles aus der letzten Woche gesehen.'
	},

	lending: {
		title: (group) => `Leihecke · ${group}`,
		heading: 'Leihecke',
		lead: 'Leihen und Verschenken im Haus. So braucht nicht jede Wohnung eine Bohrmaschine.',
		sent: (owner) => `${owner} bekommt deine Anfrage und meldet sich bei dir.`,
		withdraw: 'Anfrage zurückziehen'
	},

	login: {
		titleDoc: 'Einloggen · Pantoffel',
		language: 'Sprache',
		invite: (group) => `${group} lädt dich ein`,
		heading: 'Willkommen zu Hause.',
		lead: 'Logge dich ein, um dein Haus zu sehen. Kein Passwort, keine Telefonnummer.',
		sentHeading: 'Schau in dein Postfach',
		sentPrefix: 'Wir haben einen Link geschickt an',
		yourAddress: 'deine Adresse',
		sentSuffix:
			'. Er ist 15 Minuten gültig und funktioniert einmal. Danach kannst du einen Passkey erstellen, dann geht es beim nächsten Mal mit Fingerabdruck oder Gesicht.',
		continue: 'Weiter zum Beispiel',
		otherAddress: 'Andere Adresse',
		passkey: 'Mit Passkey einloggen',
		orEmail: 'oder mit einem Link per E-Mail',
		email: 'E-Mail-Adresse',
		emailPlaceholder: 'name@beispiel.eu',
		send: 'Login-Link schicken',
		foot1: 'Gehostet in Europa · Open Source · ohne Werbung',
		foot2: 'Nur funktionale Cookies.'
	}
};

const fr: typeof nl = {
	all: 'Tout',
	filter: 'Afficher',
	accents: {
		groen: 'Vert',
		blauw: 'Bleu',
		baksteen: 'Brique',
		pruim: 'Prune',
		oker: 'Ocre'
	},
	itemTags: { lenen: 'À prêter', weggeven: 'À donner' },
	itemAsk: { lenen: 'Emprunter', weggeven: 'Je le veux' },
	itemMeta: (kind, owner, unit) => `${kind} chez ${owner} · ${unit}`,
	replies: (n) => (n === 0 ? 'Répondre' : n === 1 ? '1 réponse' : `${n} réponses`),
	neighbours: (n) => `${n} voisins`,

	demoBar: {
		label: 'Exemple',
		notStored: 'rien n’est enregistré',
		nav: 'Exemple',
		about: 'À propos de Pantoffel',
		signInScreen: 'Écran de connexion',
		accentLabel: 'Couleur d’accent du groupe',
		theme: 'Thème',
		themes: { system: 'Automatique', light: 'Clair', dark: 'Sombre' }
	},

	frame: {
		skip: 'Aller au contenu',
		menu: 'Menu',
		mainMenu: 'Menu principal',
		chat: 'Chat',
		foot: 'Pantoffel · open source · hébergé en Europe',
		nav: {
			overview: 'Vue d’ensemble',
			board: 'Tableau d’affichage',
			chat: 'Chat',
			agenda: 'Calendrier',
			items: 'Prêt entre voisins'
		},
		lendingTab: 'Prêt'
	},

	overview: {
		title: (group) => `Ce qui se passe · ${group}`,
		thisWeek: 'Cette semaine',
		agenda: 'Calendrier',
		board: 'Sur le tableau d’affichage',
		lending: 'Prêt entre voisins',
		end1: 'C’est tout pour cette semaine.',
		end2: 'Le résumé arrive par e-mail le dimanche.'
	},

	agenda: {
		title: (group) => `Calendrier · ${group}`,
		heading: 'Calendrier',
		lead: 'Ce qui se passe dans et autour de l’immeuble. Inscrivez-vous et tout le monde saura qui vient.'
	},

	event: {
		whoAttending: (names) => `${joinNames(['Vous', ...names], 'fr')} venez`,
		whoOthers: (names, one) => `${names} ${one ? 'vient' : 'viennent'}`,
		whoNone: 'Personne n’est encore inscrit',
		attend: 'Je viens',
		withdraw: 'Me désinscrire'
	},

	poll: {
		heading: 'Vote rapide',
		yourVote: 'votre vote',
		votes: (n) => (n === 1 ? '1 voix' : `${n} voix`),
		changeVote: 'Modifier le vote',
		vote: 'Voter',
		resultAfter: 'Résultat après le vote'
	},

	chat: {
		title: (group) => `Chat · ${group}`,
		heading: 'Chat',
		lead: 'Un canal pour tout l’immeuble et un par étage ou groupe de travail.',
		members: (n) => `${n} voisins`
	},

	channel: {
		title: (name, group) => `# ${name} · ${group}`,
		back: 'Tous les canaux',
		today: 'Aujourd’hui',
		threadCount: (n) => (n === 1 ? '1 réponse dans le fil' : `${n} réponses dans le fil`),
		thread: 'Fil',
		reply: 'Répondre',
		replyLabel: 'Réponse dans le fil',
		replyPlaceholder: 'Répondre dans le fil',
		send: 'Envoyer',
		messageTo: (channel) => `Message à ${channel}`,
		sendMessage: 'Envoyer',
		notFound: 'Ce canal n’existe pas'
	},

	board: {
		title: (group) => `Tableau d’affichage · ${group}`,
		heading: 'Tableau d’affichage',
		composeTitle: 'Titre',
		composeTitlePlaceholder: 'De quoi s’agit-il ?',
		composeBody: 'Message',
		composeBodyPlaceholder: 'Donnez plus de détails (facultatif)',
		publish: 'Publier',
		cancel: 'Annuler',
		prompt: 'Écrivez quelque chose pour vos voisins…',
		pinned: 'Épinglé par l’administrateur',
		photo: (text) => `Photo : ${text}`,
		photoTag: (text) => `[photo : ${text}]`,
		justNow: 'à l’instant',
		liked: (line, oneOther) => `${line} ${oneOther ? 'aime' : 'aiment'} cela`,
		like: 'J’aime',
		replyLabel: 'Réponse',
		replyPlaceholder: 'Écrivez une réponse',
		end: 'Vous avez vu tout ce qui s’est passé la semaine dernière.'
	},

	lending: {
		title: (group) => `Prêt entre voisins · ${group}`,
		heading: 'Prêt entre voisins',
		lead: 'Prêter et donner dans l’immeuble. Ainsi, tout le monde n’a pas besoin d’avoir une perceuse.',
		sent: (owner) => `${owner} recevra votre demande et vous répondra.`,
		withdraw: 'Retirer la demande'
	},

	login: {
		titleDoc: 'Connexion · Pantoffel',
		language: 'Langue',
		invite: (group) => `${group} vous invite`,
		heading: 'Bienvenue chez vous.',
		lead: 'Connectez-vous pour voir vos voisins. Pas de mot de passe, pas de numéro de téléphone.',
		sentHeading: 'Consultez votre boîte e-mail',
		sentPrefix: 'Nous avons envoyé un lien à',
		yourAddress: 'votre adresse',
		sentSuffix:
			'. Il est valable 15 minutes et ne fonctionne qu’une fois. Ensuite, vous pourrez créer une clé d’accès et vous connecter avec votre empreinte ou votre visage.',
		continue: 'Continuer vers l’exemple',
		otherAddress: 'Autre adresse',
		passkey: 'Se connecter avec une clé d’accès',
		orEmail: 'ou avec un lien par e-mail',
		email: 'Adresse e-mail',
		emailPlaceholder: 'nom@exemple.eu',
		send: 'Envoyer un lien de connexion',
		foot1: 'Hébergé en Europe · open source · sans publicité',
		foot2: 'Seulement des cookies fonctionnels.'
	}
};

const es: typeof nl = {
	all: 'Todo',
	filter: 'Mostrar',
	accents: {
		groen: 'Verde',
		blauw: 'Azul',
		baksteen: 'Ladrillo',
		pruim: 'Ciruela',
		oker: 'Ocre'
	},
	itemTags: { lenen: 'Se presta', weggeven: 'Se regala' },
	itemAsk: { lenen: 'Pedir prestado', weggeven: 'Lo quiero' },
	itemMeta: (kind, owner, unit) => `${kind} en casa de ${owner} · ${unit}`,
	replies: (n) => (n === 0 ? 'Responder' : n === 1 ? '1 respuesta' : `${n} respuestas`),
	neighbours: (n) => `${n} vecinos`,

	demoBar: {
		label: 'Ejemplo',
		notStored: 'no se guarda nada',
		nav: 'Ejemplo',
		about: 'Sobre Pantoffel',
		signInScreen: 'Pantalla de inicio de sesión',
		accentLabel: 'Color de acento del grupo',
		theme: 'Tema',
		themes: { system: 'Automático', light: 'Claro', dark: 'Oscuro' }
	},

	frame: {
		skip: 'Ir al contenido',
		menu: 'Menú',
		mainMenu: 'Menú principal',
		chat: 'Chat',
		foot: 'Pantoffel · código abierto · alojado en Europa',
		nav: {
			overview: 'Resumen',
			board: 'Tablón',
			chat: 'Chat',
			agenda: 'Agenda',
			items: 'Rincón de préstamos'
		},
		lendingTab: 'Préstamos'
	},

	overview: {
		title: (group) => `Lo que pasa · ${group}`,
		thisWeek: 'Esta semana',
		agenda: 'Agenda',
		board: 'En el tablón',
		lending: 'Rincón de préstamos',
		end1: 'Eso es todo por esta semana.',
		end2: 'El resumen te llega por correo el domingo.'
	},

	agenda: {
		title: (group) => `Agenda · ${group}`,
		heading: 'Agenda',
		lead: 'Lo que pasa en el edificio y alrededor. Apúntate y todos sabrán quién viene.'
	},

	event: {
		whoAttending: (names) => `${joinNames(['Tú', ...names], 'es')} venís`,
		whoOthers: (names, one) => `${names} ${one ? 'viene' : 'vienen'}`,
		whoNone: 'Todavía no se ha apuntado nadie',
		attend: 'Yo voy',
		withdraw: 'Borrarme'
	},

	poll: {
		heading: 'Votación rápida',
		yourVote: 'tu voto',
		votes: (n) => (n === 1 ? '1 voto' : `${n} votos`),
		changeVote: 'Cambiar el voto',
		vote: 'Votar',
		resultAfter: 'Resultado después de votar'
	},

	chat: {
		title: (group) => `Chat · ${group}`,
		heading: 'Chat',
		lead: 'Un canal para todo el edificio y uno por planta o grupo de trabajo.',
		members: (n) => `${n} vecinos`
	},

	channel: {
		title: (name, group) => `# ${name} · ${group}`,
		back: 'Todos los canales',
		today: 'Hoy',
		threadCount: (n) => (n === 1 ? '1 respuesta en el hilo' : `${n} respuestas en el hilo`),
		thread: 'Hilo',
		reply: 'Responder',
		replyLabel: 'Respuesta en el hilo',
		replyPlaceholder: 'Responder en el hilo',
		send: 'Enviar',
		messageTo: (channel) => `Mensaje a ${channel}`,
		sendMessage: 'Enviar',
		notFound: 'Este canal no existe'
	},

	board: {
		title: (group) => `Tablón · ${group}`,
		heading: 'Tablón',
		composeTitle: 'Título',
		composeTitlePlaceholder: '¿De qué se trata?',
		composeBody: 'Mensaje',
		composeBodyPlaceholder: 'Cuenta algo más (opcional)',
		publish: 'Publicar',
		cancel: 'Cancelar',
		prompt: 'Escribe algo para tus vecinos…',
		pinned: 'Fijado por el administrador',
		photo: (text) => `Foto: ${text}`,
		photoTag: (text) => `[foto: ${text}]`,
		justNow: 'ahora mismo',
		liked: (line, oneOther) => `A ${line} ${oneOther ? 'le gusta' : 'les gusta'} esto`,
		like: 'Me gusta',
		replyLabel: 'Respuesta',
		replyPlaceholder: 'Escribe una respuesta',
		end: 'Has visto todo lo de la semana pasada.'
	},

	lending: {
		title: (group) => `Rincón de préstamos · ${group}`,
		heading: 'Rincón de préstamos',
		lead: 'Prestar y regalar en el edificio. Así no hace falta que cada casa tenga un taladro.',
		sent: (owner) => `${owner} recibirá tu solicitud y te responderá.`,
		withdraw: 'Retirar la solicitud'
	},

	login: {
		titleDoc: 'Iniciar sesión · Pantoffel',
		language: 'Idioma',
		invite: (group) => `${group} te invita`,
		heading: 'Bienvenido a casa.',
		lead: 'Inicia sesión para ver a tus vecinos. Sin contraseña, sin número de teléfono.',
		sentHeading: 'Mira tu correo',
		sentPrefix: 'Hemos enviado un enlace a',
		yourAddress: 'tu dirección',
		sentSuffix:
			'. Es válido durante 15 minutos y funciona una sola vez. Después podrás crear una clave de acceso y entrar la próxima vez con tu huella o tu cara.',
		continue: 'Continuar al ejemplo',
		otherAddress: 'Otra dirección',
		passkey: 'Iniciar sesión con clave de acceso',
		orEmail: 'o con un enlace por correo',
		email: 'Correo electrónico',
		emailPlaceholder: 'nombre@ejemplo.eu',
		send: 'Enviar enlace de acceso',
		foot1: 'Alojado en Europa · código abierto · sin publicidad',
		foot2: 'Solo cookies funcionales.'
	}
};

const it: typeof nl = {
	all: 'Tutto',
	filter: 'Mostra',
	accents: {
		groen: 'Verde',
		blauw: 'Blu',
		baksteen: 'Mattone',
		pruim: 'Prugna',
		oker: 'Ocra'
	},
	itemTags: { lenen: 'In prestito', weggeven: 'Da regalare' },
	itemAsk: { lenen: 'Prendi in prestito', weggeven: 'Lo voglio' },
	itemMeta: (kind, owner, unit) => `${kind} da ${owner} · ${unit}`,
	replies: (n) => (n === 0 ? 'Rispondi' : n === 1 ? '1 risposta' : `${n} risposte`),
	neighbours: (n) => `${n} vicini`,

	demoBar: {
		label: 'Esempio',
		notStored: 'non viene salvato niente',
		nav: 'Esempio',
		about: 'Su Pantoffel',
		signInScreen: 'Schermata di accesso',
		accentLabel: 'Colore d’accento del gruppo',
		theme: 'Tema',
		themes: { system: 'Automatico', light: 'Chiaro', dark: 'Scuro' }
	},

	frame: {
		skip: 'Vai al contenuto',
		menu: 'Menu',
		mainMenu: 'Menu principale',
		chat: 'Chat',
		foot: 'Pantoffel · open source · ospitato in Europa',
		nav: {
			overview: 'Panoramica',
			board: 'Bacheca',
			chat: 'Chat',
			agenda: 'Calendario',
			items: 'Angolo dei prestiti'
		},
		lendingTab: 'Prestiti'
	},

	overview: {
		title: (group) => `Cosa succede · ${group}`,
		thisWeek: 'Questa settimana',
		agenda: 'Calendario',
		board: 'In bacheca',
		lending: 'Angolo dei prestiti',
		end1: 'Per questa settimana è tutto.',
		end2: 'Il riepilogo arriva per e-mail la domenica.'
	},

	agenda: {
		title: (group) => `Calendario · ${group}`,
		heading: 'Calendario',
		lead: 'Cosa succede nell’edificio e intorno. Iscriviti e tutti sapranno chi viene.'
	},

	event: {
		whoAttending: (names) => `${joinNames(['Tu', ...names], 'it')} venite`,
		whoOthers: (names, one) => `${names} ${one ? 'viene' : 'vengono'}`,
		whoNone: 'Non si è ancora iscritto nessuno',
		attend: 'Io vengo',
		withdraw: 'Cancellami'
	},

	poll: {
		heading: 'Voto rapido',
		yourVote: 'il tuo voto',
		votes: (n) => (n === 1 ? '1 voto' : `${n} voti`),
		changeVote: 'Cambia il voto',
		vote: 'Vota',
		resultAfter: 'Risultato dopo il voto'
	},

	chat: {
		title: (group) => `Chat · ${group}`,
		heading: 'Chat',
		lead: 'Un canale per tutto l’edificio e uno per piano o gruppo di lavoro.',
		members: (n) => `${n} vicini`
	},

	channel: {
		title: (name, group) => `# ${name} · ${group}`,
		back: 'Tutti i canali',
		today: 'Oggi',
		threadCount: (n) =>
			n === 1 ? '1 risposta nella discussione' : `${n} risposte nella discussione`,
		thread: 'Discussione',
		reply: 'Rispondi',
		replyLabel: 'Risposta nella discussione',
		replyPlaceholder: 'Rispondi nella discussione',
		send: 'Invia',
		messageTo: (channel) => `Messaggio a ${channel}`,
		sendMessage: 'Invia',
		notFound: 'Questo canale non esiste'
	},

	board: {
		title: (group) => `Bacheca · ${group}`,
		heading: 'Bacheca',
		composeTitle: 'Titolo',
		composeTitlePlaceholder: 'Di cosa si tratta?',
		composeBody: 'Messaggio',
		composeBodyPlaceholder: 'Aggiungi qualche dettaglio (facoltativo)',
		publish: 'Pubblica',
		cancel: 'Annulla',
		prompt: 'Scrivi qualcosa ai tuoi vicini…',
		pinned: 'Fissato dall’amministratore',
		photo: (text) => `Foto: ${text}`,
		photoTag: (text) => `[foto: ${text}]`,
		justNow: 'proprio ora',
		liked: (line, oneOther) => `${line} ${oneOther ? 'apprezza' : 'apprezzano'} questo`,
		like: 'Mi piace',
		replyLabel: 'Risposta',
		replyPlaceholder: 'Scrivi una risposta',
		end: 'Hai visto tutto quello che è successo la settimana scorsa.'
	},

	lending: {
		title: (group) => `Angolo dei prestiti · ${group}`,
		heading: 'Angolo dei prestiti',
		lead: 'Prestare e regalare nell’edificio. Così non serve che ogni appartamento abbia un trapano.',
		sent: (owner) => `${owner} riceverà la tua richiesta e ti risponderà.`,
		withdraw: 'Ritira la richiesta'
	},

	login: {
		titleDoc: 'Accedi · Pantoffel',
		language: 'Lingua',
		invite: (group) => `${group} ti invita`,
		heading: 'Bentornato a casa.',
		lead: 'Accedi per vedere i tuoi vicini. Niente password, niente numero di telefono.',
		sentHeading: 'Controlla la tua posta',
		sentPrefix: 'Abbiamo inviato un link a',
		yourAddress: 'il tuo indirizzo',
		sentSuffix:
			'. È valido per 15 minuti e funziona una sola volta. Poi potrai creare una passkey e la prossima volta accedere con l’impronta o il volto.',
		continue: 'Continua con l’esempio',
		otherAddress: 'Altro indirizzo',
		passkey: 'Accedi con passkey',
		orEmail: 'oppure con un link via e-mail',
		email: 'Indirizzo e-mail',
		emailPlaceholder: 'nome@esempio.eu',
		send: 'Invia il link di accesso',
		foot1: 'Ospitato in Europa · open source · senza pubblicità',
		foot2: 'Solo cookie funzionali.'
	}
};

export const demoText = { nl, en, de, fr, es, it } satisfies Record<Lang, typeof nl>;
