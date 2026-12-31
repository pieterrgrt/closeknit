// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Texts for the home page, in Dutch, English, German and French; see login.ts. The page names
 * only what works today. What stands behind the windows is made up and could be
 * a message on the notice board or in a chat; keep it that way.
 */

import type { Lang } from './login.js';

const nl = {
	description: 'Een besloten, open-source ontmoetingsplek voor je gebouw, gehost in Europa.',
	signIn: 'Inloggen',
	windows: 'Ramen van een voorbeeldhuis',
	example: 'Voorbeeld',
	house: 'Ahorn 12',
	houseNote: 'Een verzonnen huis.',
	tap: 'Tik een raam aan.',
	/** In the order of the letters p, a, n, t, o, f, f, e, l. */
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
	lead: 'Pantoffel is een besloten plek voor de mensen in één gebouw, met een prikbord en een chat per verdieping. Alleen leden zien wat er staat.',
	worksHeading: 'Wat er werkt',
	works: [
		[
			'Prikbord',
			'Berichten voor het hele gebouw of voor één verdieping, met reacties. Bij iets dringends ook een e-mail.'
		],
		['Chat', 'Eén voor het hele gebouw en één per verdieping.'],
		['Agenda', 'Activiteiten, waar je je voor aanmeldt.'],
		['Peilingen', 'De uitslag toont aantallen, geen namen.'],
		['Uitleenhoek', 'Spullen om te lenen of weg te geven.'],
		['Uitnodigen', 'Met een link of een QR-code. Een beheerder kan nieuwe leden eerst goedkeuren.'],
		[
			'Melden',
			'Leden melden een bericht of reactie op het prikbord of een chatbericht, beheerders beslissen en geven een reden. Zonder account kan het met het formulier onder Melden.'
		],
		['Downloaden', 'Alles wat je zelf invulde, schreef en koos, als bestand.']
	],
	demoHeading: 'Voorbeeld',
	demo: 'Ahorn 12 om zelf doorheen te klikken. Niets wordt opgeslagen.',
	openDemo: 'Open het voorbeeld',
	sourceHeading: 'Broncode',
	source: 'Pantoffel is open source (AGPL-3.0) en wordt in Europa gehost.',
	openSource: 'Broncode op GitHub'
};

const en: typeof nl = {
	description: 'A private, open-source meeting place for your building, hosted in Europe.',
	signIn: 'Sign in',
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
	lead: 'Pantoffel is a private place for the people in one building, with a notice board and a chat for each floor. Only members see what is there.',
	worksHeading: 'What works',
	works: [
		[
			'Notice board',
			'Messages for the whole building or for one floor, with replies. When it is urgent, also an e-mail.'
		],
		['Chat', 'One for the whole building and one for each floor.'],
		['Calendar', 'Activities you can sign up for.'],
		['Polls', 'The result shows numbers, no names.'],
		['Lending corner', 'Things to borrow or to give away.'],
		['Inviting', 'With a link or a QR code. An admin can approve new members first.'],
		[
			'Reporting',
			'Members report a message or reply on the notice board or a chat message, admins decide and give a reason. Without an account, use the form under Report.'
		],
		['Downloading', 'Everything you filled in, wrote and chose yourself, as a file.']
	],
	demoHeading: 'Example',
	demo: 'Ahorn 12, to click through yourself. Nothing is stored.',
	openDemo: 'Open the example',
	sourceHeading: 'Source code',
	source: 'Pantoffel is open source (AGPL-3.0) and hosted in Europe.',
	openSource: 'Source code on GitHub'
};

const de: typeof nl = {
	description: 'Ein geschlossener Open-Source-Treffpunkt für dein Haus, gehostet in Europa.',
	signIn: 'Einloggen',
	windows: 'Fenster eines Beispielhauses',
	example: 'Beispiel',
	house: 'Ahorn 12',
	houseNote: 'Ein erfundenes Haus.',
	tap: 'Tippe auf ein Fenster.',
	behind: [
		{ title: 'Leiter zu verleihen, 3 Meter', note: 'Lena, vierte Etage, an der Pinnwand' },
		{ title: 'Wer hat eine Bohrmaschine?', note: 'Jonas, zweite Etage, an der Pinnwand' },
		{ title: 'Umtrunk auf dem Dach', note: 'Donnerstag um 19 Uhr, an der Pinnwand' },
		{ title: 'Paket für Weber', note: 'Mira, erste Etage, im Chat' },
		{ title: 'Fahrradkeller aufräumen', note: 'Samstag um 10 Uhr, an der Pinnwand' },
		{ title: 'Wer hat den Kellerschlüssel?', note: 'Sam, Erdgeschoss, im Chat' },
		{ title: 'Wasser abgestellt', note: 'Dienstag von 9 bis 12 Uhr, oben an der Pinnwand' },
		{ title: 'Geht die Musik etwas leiser?', note: 'Im Chat der dritten Etage' },
		{ title: 'Ableger übrig', note: 'Sanne, Erdgeschoss, an der Pinnwand' }
	],
	lead: 'Pantoffel ist ein geschlossener Ort für die Menschen in einem Haus, mit einer Pinnwand und einem Chat pro Etage. Nur Mitglieder sehen, was dort steht.',
	worksHeading: 'Was funktioniert',
	works: [
		[
			'Pinnwand',
			'Nachrichten für das ganze Haus oder für eine Etage, mit Antworten. Bei Dringendem auch eine E-Mail.'
		],
		['Chat', 'Einer für das ganze Haus und einer pro Etage.'],
		['Kalender', 'Aktivitäten, für die du dich anmeldest.'],
		['Umfragen', 'Das Ergebnis zeigt Zahlen, keine Namen.'],
		['Leihecke', 'Dinge zum Ausleihen oder Verschenken.'],
		[
			'Einladen',
			'Mit einem Link oder einem QR-Code. Wer die Gruppe verwaltet, kann neue Mitglieder erst bestätigen.'
		],
		[
			'Melden',
			'Mitglieder melden eine Nachricht oder Antwort an der Pinnwand oder eine Chatnachricht; wer die Gruppe verwaltet, entscheidet und nennt einen Grund. Ohne Konto geht es mit dem Formular unter Melden.'
		],
		['Herunterladen', 'Alles, was du selbst eingegeben, geschrieben und gewählt hast, als Datei.']
	],
	demoHeading: 'Beispiel',
	demo: 'Ahorn 12, zum Durchklicken. Nichts wird gespeichert.',
	openDemo: 'Beispiel öffnen',
	sourceHeading: 'Quellcode',
	source: 'Pantoffel ist Open Source (AGPL-3.0) und wird in Europa gehostet.',
	openSource: 'Quellcode auf GitHub'
};

const fr: typeof nl = {
	description: 'Un lieu de rencontre privé et open source pour votre immeuble, hébergé en Europe.',
	signIn: 'Se connecter',
	windows: 'Fenêtres d’une maison d’exemple',
	example: 'Exemple',
	house: 'Ahorn 12',
	houseNote: 'Une maison inventée.',
	tap: 'Touchez une fenêtre.',
	behind: [
		{
			title: 'Échelle à prêter, 3 mètres',
			note: 'Lena, quatrième étage, sur le tableau d’affichage'
		},
		{ title: 'Qui a une perceuse ?', note: 'Jonas, deuxième étage, sur le tableau d’affichage' },
		{ title: 'Apéritif sur le toit', note: 'Jeudi à 19 h, sur le tableau d’affichage' },
		{ title: 'Colis pour Weber', note: 'Mira, premier étage, dans le chat' },
		{ title: 'Ranger la cave à vélos', note: 'Samedi à 10 h, sur le tableau d’affichage' },
		{ title: 'Qui a la clé de la cave ?', note: 'Sam, rez-de-chaussée, dans le chat' },
		{ title: 'Eau coupée', note: 'Mardi de 9 h à 12 h, épinglé sur le tableau d’affichage' },
		{
			title: 'La musique peut-elle être un peu moins forte ?',
			note: 'Dans le chat du troisième étage'
		},
		{ title: 'Boutures en trop', note: 'Sanne, rez-de-chaussée, sur le tableau d’affichage' }
	],
	lead: 'Pantoffel est un lieu privé pour les personnes d’un même immeuble, avec un tableau d’affichage et un chat par étage. Seuls les membres voient ce qui s’y trouve.',
	worksHeading: 'Ce qui fonctionne',
	works: [
		[
			'Tableau d’affichage',
			'Des messages pour tout l’immeuble ou pour un seul étage, avec des réponses. Pour ce qui est urgent, aussi un e-mail.'
		],
		['Chat', 'Un pour tout l’immeuble et un par étage.'],
		['Calendrier', 'Des activités auxquelles vous inscrivez.'],
		['Sondages', 'Le résultat montre des nombres, pas des noms.'],
		['Prêt entre voisins', 'Des objets à prêter ou à donner.'],
		[
			'Inviter',
			'Avec un lien ou un code QR. Un administrateur peut approuver d’abord les nouveaux membres.'
		],
		[
			'Signaler',
			'Les membres signalent un message ou une réponse sur le tableau d’affichage ou un message dans le chat ; les administrateurs décident et donnent une raison. Sans compte, utilisez le formulaire sous Signaler.'
		],
		[
			'Télécharger',
			'Tout ce que vous avez saisi, écrit et choisi vous-même, sous forme de fichier.'
		]
	],
	demoHeading: 'Exemple',
	demo: 'Ahorn 12, à parcourir vous-même. Rien n’est enregistré.',
	openDemo: 'Ouvrir l’exemple',
	sourceHeading: 'Code source',
	source: 'Pantoffel est open source (AGPL-3.0) et hébergé en Europe.',
	openSource: 'Code source sur GitHub'
};

export const homeText = { nl, en, de, fr } satisfies Record<Lang, typeof nl>;
