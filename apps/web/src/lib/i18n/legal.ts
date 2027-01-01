// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Privacy statement and legal notice. Every sentence about data describes what
 * the code and the server actually do; change the text when they change.
 */

import type { Lang } from './login.js';

/** The languages these texts exist in; the German of the legal notice stands apart below. */
export type LegalLang = 'nl' | 'en';

/** German, French, Spanish and Italian readers get the English text, with a line that says so. */
export const legalLang = (lang: Lang): LegalLang => (lang === 'nl' ? 'nl' : 'en');
export const notInGerman = 'Diesen Text gibt es nur auf Englisch und Niederländisch.';
export const notInFrench = 'Ce texte n’existe qu’en anglais et en néerlandais.';
export const notInSpanish = 'Este texto solo existe en inglés y en neerlandés.';
export const notInItalian = 'Questo testo esiste solo in inglese e in olandese.';

export const CONTACT = 'pieter@regoort.me';

export interface LegalSection {
	heading: string;
	text: string[];
}

export const privacyText: Record<
	LegalLang,
	{ title: string; sections: LegalSection[]; updated: string }
> = {
	nl: {
		title: 'Privacy',
		sections: [
			{
				heading: 'Wie is verantwoordelijk?',
				text: [`Pieter Regoort, Marchlewskistraße 63, 10243 Berlijn, Duitsland, ${CONTACT}.`]
			},
			{
				heading: 'Wat we opslaan',
				text: [
					'Je e-mailadres, om je een inloglink te sturen, om je te mailen als iemand in je groep iets dringends op het prikbord zet en, als je eigenaar of beheerder van een groep bent, als daar iets is gemeld; zonder adres kun je niet inloggen. Je weergavenaam en, als je die invult, je huisnummer en verdieping. Per groep onthouden we of je die dringende e-mails wilt ontvangen. Bij je account staan ook een taal en tijdzone (nu standaard Nederlands en Europe/Amsterdam).',
					'Passkeys die je toevoegt: de publieke sleutel met het bijbehorende ID, een gebruiksteller, hoe het apparaat verbinding maakt, de naam van het soort apparaat en wanneer je hem maakte en gebruikte. Van elke keer dat je inlogt een hash (een onomkeerbare afdruk) van je sessie, met begin, einde en laatste gebruik.',
					'De groepen waarvan je lid bent en je rol daarin. Wat je schrijft op het prikbord, in reacties en in de chat. Activiteiten die je in de agenda zet en waarvoor je je aanmeldt, peilingen die je maakt en wat je stemt, spullen die je in de uitleenhoek zet en je aanvragen. Wat de eigenaar en beheerders op de pagina Over het gebouw zetten, zoals namen en telefoonnummers van contactpersonen, en wie die pagina het laatst wijzigde. Meldingen die je doet of die over jouw berichten gaan. Voor een abonnement op de agenda bewaren we per groep een hash (een onomkeerbare afdruk) van de link van elk lid, niet de link zelf. Verwijdert een eigenaar of beheerder zonder melding een bericht, reactie, chatbericht, activiteit, peiling of voorwerp van jou: de motivering, wie het deed en wanneer, en van wanneer het was, niet de tekst.',
					'Om misbruik te beperken tellen we inlogaanvragen in het werkgeheugen van de server; een e-mailadres verdwijnt daar binnen anderhalf uur.'
				]
			},
			{
				heading: 'Waarom',
				text: [
					'Om Pantoffel te laten werken: je laten inloggen, je groep tonen en je berichten aan je buren laten zien (art. 6 lid 1 sub b AVG). Meldingen behandelen we en motiveringen bewaren we omdat de Digital Services Act dat vraagt (art. 6 lid 1 sub c AVG; art. 16 en 17 DSA). Logboeken houden we om de dienst veilig te houden (art. 6 lid 1 sub f AVG).'
				]
			},
			{
				heading: 'Wie het ziet',
				text: [
					'Wat je in een groep schrijft, zien alleen de leden van die groep; de chat, activiteiten en peilingen van een verdieping alleen de leden van die verdieping. Wie zich aanmeldt voor een activiteit, zien allen die de activiteit zien. De uitslag van een peiling toont hoeveel stemmen elk antwoord kreeg, niet wie wat stemde; bij weinig stemmers kan uit de aantallen blijken wat iemand koos. Een aanvraag in de uitleenhoek ziet alleen de eigenaar van het voorwerp. Alle leden van een groep zien elkaars weergavenaam en, als die zijn ingevuld, huisnummer en verdieping. De eigenaar en beheerders van een groep behandelen meldingen. Meldt iemand een chatbericht van een verdieping, dan zien zij dat ene bericht tot ze hebben beslist, ook als ze niet op die verdieping wonen. Bij een dringend bericht staan de naam van de schrijver en de titel in de e-mail aan de leden voor wie het is; die komt aan bij hun eigen e-mailprovider. Je e-mailadres zien andere leden niet. Per groep onthouden we voor jou alleen wanneer je het prikbord, de chat en de agenda voor het laatst opende, om te tonen wat nieuw is; andere leden zien dat niet. Een reactie (duim of hartje) op een bericht bewaren we bij je lidmaatschap, zodat je haar kunt terugnemen; andere leden zien alleen hoeveel reacties er zijn, niet van wie. Wie de abonnementslink van een lid heeft, kan de agenda van de groep en van de verdiepingen waar dat lid op zit als bestand lezen, ook zonder in te loggen; die link is persoonlijk en kun je op de agendapagina vernieuwen, waarbij de oude wordt ingetrokken. Wij kunnen als beheerder van de server technisch bij de gegevens. We verkopen niets en tonen geen advertenties.'
				]
			},
			{
				heading: 'Waar het staat',
				text: [
					'Op een server van Contabo GmbH in Duitsland, die als verwerker voor ons werkt. Onze e-mails versturen we met onze eigen mailserver op dezelfde server; van die mailserver staat een versleutelde back-up bij Hetzner Online GmbH, binnen de EU. We slaan je gegevens niet buiten de EU op. Onze e-mails komen aan bij je eigen e-mailprovider.'
				]
			},
			{
				heading: 'Hoe lang',
				text: [
					'Je account en je gegevens bewaren we tot ze worden verwijderd. Berichten, reacties, activiteiten, peilingen en spullen kun je zelf wissen zolang je lid bent, en de beheerder van je groep kan dat ook als die ze kan zien. Ze blijven staan als je de groep verlaat; mail ons dan, of verwijder je account. Dat kan op de inlogpagina: je profiel, lidmaatschappen, berichten, reacties, chat, activiteiten, aanmeldingen, peilingen, stemmen, spullen, aanvragen, meldingen en motiveringen over jouw berichten gaan dan meteen weg. De abonnementslink van een lid gaat weg als het lid de groep verlaat of het account wordt verwijderd. Ben je eigenaar van een groep, dan draag je die eerst over of verwijder je hem met alles erin.',
					'Een inloglink werkt 15 minuten en één keer. Het e-mailadres dat bij een link hoort, wissen we vanaf een dag nadat de link is verlopen, bij de eerstvolgende aanvraag. Je blijft 30 dagen ingelogd; de gegevens van een verlopen sessie wissen we binnen een uur.',
					'Een melding wissen we zes maanden na de beslissing, of eerder als de groep verdwijnt of het account wordt verwijderd van wie de melding deed of over wie ze gaat. Een melding waarover nog niet is beslist, blijft staan. De motivering bij iets wat zonder melding is verwijderd, wissen we zes maanden na het verwijderen, of eerder als de groep of het account van de schrijver verdwijnt.',
					'De webserver die http doorstuurt naar https houdt een logboek met IP-adressen bij, dat we 14 dagen bewaren. Logboeken van de app kunnen bij een fout je e-mailadres bevatten, en onze mailserver legt in zijn logboek vast naar welk adres elke e-mail gaat. Ook die logboeken wissen we na 14 dagen.'
				]
			},
			{
				heading: 'Als je ons schrijft',
				text: [
					'Wat je op het contactformulier invult (je e-mailadres, je naam als je die geeft en je bericht), komt per mail bij ons aan, via onze eigen mailserver. We gebruiken het alleen om je te antwoorden (art. 6 lid 1 sub f AVG; bij vragen over je account sub b) en wissen het als het daarvoor niet meer nodig is. De app slaat het niet op. Om misbruik te beperken tellen we berichten per IP-adres in het werkgeheugen; dat adres verdwijnt daar binnen ruim twee uur.'
				]
			},
			{
				heading: 'Cookies',
				text: [
					'Eén cookie om je 30 dagen ingelogd te houden en, als je een passkey gebruikt, een tweede die na 5 minuten vervalt. Beide zijn nodig voor de dienst; daarvoor is geen toestemming nodig (§ 25 lid 2 nr. 2 TDDDG). Het voorbeeld onder /demo onthoudt je kleur en thema in je browser. Geen cookies van anderen, geen statistieken.'
				]
			},
			{
				heading: 'Je rechten',
				text: [
					'Op de inlogpagina kun je onder ‘Gegevens downloaden’ je profiel, passkeys, groepen, berichten, reacties, chatberichten, activiteiten, aanmeldingen, peilingen, stemmen, spullen, aanvragen en de meldingen die je deed downloaden. Voor de rest, zoals wat je schreef in een groep die je hebt verlaten en meldingen en motiveringen over jou, mail je ons. Je kunt je gegevens laten inzien, verbeteren of verwijderen, de verwerking laten beperken, ze laten overdragen en bezwaar maken (art. 15–21 AVG).',
					`Mail daarvoor naar ${CONTACT}. Je kunt ook een klacht indienen bij de Berliner Beauftragte für Datenschutz und Informationsfreiheit, of bij de toezichthouder in je eigen land.`
				]
			}
		],
		updated: 'Stand: 1 januari 2027.'
	},
	en: {
		title: 'Privacy',
		sections: [
			{
				heading: 'Who is responsible?',
				text: [`Pieter Regoort, Marchlewskistraße 63, 10243 Berlin, Germany, ${CONTACT}.`]
			},
			{
				heading: 'What we store',
				text: [
					'Your e-mail address, to send you a sign-in link, to e-mail you when someone in your group posts something urgent on the notice board and, if you are the owner or an admin of a group, when something there has been reported; without it you cannot sign in. Your display name and, if you fill them in, your house number and floor. Per group we keep whether you want to receive those urgent e-mails. Your account also holds a language and time zone (currently Dutch and Europe/Amsterdam by default).',
					'Passkeys you add: the public key and its ID, a usage counter, how the device connects, the name of the kind of device and when you made and used it. For each sign-in a hash (an irreversible fingerprint) of your session, with its start, end and last use.',
					'The groups you belong to and your role in them. What you write on the notice board, in replies and in the chat. Activities you put in the calendar and sign up for, polls you make and what you vote, things you put in the lending corner and your requests. What the owner and admins put on the page about the building, such as names and phone numbers of contacts, and who last changed that page. Reports you make or that concern your messages. For a calendar subscription we keep, per group, a hash (an irreversible fingerprint) of each member’s link, not the link itself. If an owner or admin deletes a message, reply, chat message, activity, poll or item of yours without a report: the reasons, who did it and when, and when it was written, not the text.',
					'To limit abuse we count sign-in requests in the server’s memory; an e-mail address is removed from it within an hour and a half.'
				]
			},
			{
				heading: 'Why',
				text: [
					'To make Pantoffel work: to sign you in, show your group and show your messages to your neighbours (Art. 6(1)(b) GDPR). We handle reports and keep reasons because the Digital Services Act requires it (Art. 6(1)(c) GDPR; Art. 16 and 17 DSA). We keep logs to keep the service secure (Art. 6(1)(f) GDPR).'
				]
			},
			{
				heading: 'Who sees it',
				text: [
					'What you write in a group is seen only by the members of that group; a floor’s chat, activities and polls only by the members of that floor. Everyone who sees an activity sees who signed up for it. The result of a poll shows how many votes each answer got, not who voted what; with few voters the numbers can give away what someone chose. A request in the lending corner is seen only by the owner of the thing. All members of a group see each other’s display name and, if filled in, house number and floor. A group’s owner and admins handle reports. If someone reports a message in a floor’s chat, they see that one message until they have decided, even if they do not live on that floor. For an urgent message, the e-mail to the members it is for has the writer’s name and the title; it arrives at their own e-mail provider. Other members do not see your e-mail address. For each group we remember, for you alone, when you last opened the board, the chat and the calendar, to show what is new; other members do not see it. A reaction (thumb or heart) to a message is kept with your membership so that you can take it back; other members see only how many reactions there are, not whose. Anyone who has a member’s subscription link can read the group’s calendar and the calendars of the floors that member is on as a file, also without signing in; the link is personal and you can renew it on the calendar page, which revokes the old one. As operators of the server we can technically access the data. We sell nothing and show no ads.'
				]
			},
			{
				heading: 'Where it is',
				text: [
					'On a server run by Contabo GmbH in Germany, which processes the data for us. We send our e-mails with our own mail server on the same machine; an encrypted backup of that mail server is kept at Hetzner Online GmbH, within the EU. We do not store your data outside the EU. Our e-mails arrive at your own e-mail provider.'
				]
			},
			{
				heading: 'How long',
				text: [
					'We keep your account and your data until they are deleted. You can delete your messages, replies, activities, polls and things yourself while you are a member, and so can your group’s admin if they can see them. They remain if you leave the group; e-mail us then, or delete your account. You can do that on the sign-in page: your profile, memberships, messages, replies, chat, activities, sign-ups, polls, votes, things, requests, reports and the reasons about your messages then go at once. A member’s subscription link goes when the member leaves the group or the account is deleted. If you own a group, you first hand it over or delete it with everything in it.',
					'A sign-in link works for 15 minutes, once. We delete the e-mail address stored with a link from one day after it expired, at the next request. You stay signed in for 30 days; we delete the record of an expired session within an hour.',
					'We delete a report six months after the decision, or earlier if the group or the account of the person who made the report, or whom it concerns, is deleted. A report that has not been decided yet stays. We delete the reasons for something removed without a report six months after the removal, or earlier if the group or the writer’s account is deleted.',
					'The web server that forwards http to https keeps a log with IP addresses, which we keep for 14 days. The app’s logs can contain your e-mail address when something fails, and our mail server records in its log which address each e-mail goes to. We delete those logs after 14 days as well.'
				]
			},
			{
				heading: 'When you write to us',
				text: [
					'What you fill in on the contact form (your e-mail address, your name if you give it, and your message) reaches us by e-mail, through our own mail server. We only use it to answer you (Art. 6(1)(f) GDPR; for questions about your account, point (b)) and delete it once it is no longer needed for that. The app does not store it. To limit abuse we count messages per IP address in the server’s memory; that address is removed from it within a little over two hours.'
				]
			},
			{
				heading: 'Cookies',
				text: [
					'One cookie to keep you signed in for 30 days and, if you use a passkey, a second one that expires after 5 minutes. Both are needed for the service, so no consent is required (§ 25(2) no. 2 TDDDG). The example under /demo remembers your colour and theme in your browser. No third-party cookies, no statistics.'
				]
			},
			{
				heading: 'Your rights',
				text: [
					'On the sign-in page, ‘Download data’ gives you your profile, passkeys, groups, messages, replies, chat messages, activities, sign-ups, polls, votes, things, requests and the reports you made. For the rest, such as what you wrote in a group you have left and reports and reasons about you, e-mail us. You can ask to see, correct or delete your data, restrict its processing, receive it in a portable form and object (Art. 15–21 GDPR).',
					`E-mail ${CONTACT} for this. You can also complain to the Berliner Beauftragte für Datenschutz und Informationsfreiheit, or to the supervisory authority in your own country.`
				]
			}
		],
		updated: 'Last updated: 1 January 2027.'
	}
};

/** Terms on content (Art. 14 DSA). Like the privacy statement: only what the app actually does. */
export const termsText: Record<
	LegalLang,
	{ title: string; sections: LegalSection[]; updated: string }
> = {
	nl: {
		title: 'Voorwaarden',
		sections: [
			{
				heading: 'Wat niet mag',
				text: [
					'Je plaatst niets wat strafbaar of onrechtmatig is, niets wat iemand beledigt, bedreigt of pest, geen gegevens of foto’s van iemand zonder toestemming, en geen reclame of spam.'
				]
			},
			{
				heading: 'Melden',
				text: [
					'Elk lid kan een bericht, reactie of chatbericht melden. De eigenaar en beheerders van de groep zien wat er gemeld is en waarom, niet wie het meldde.'
				]
			},
			{
				heading: 'Beslissen',
				text: [
					'Na een melding beslist een eigenaar of beheerder, dus een mens, of iets blijft staan of wordt verwijderd, en schrijft daar een motivering bij. Besluit de groep na zeven dagen niets, dan kunnen wij beslissen. Meldingen via het formulier zonder account behandelen wij zelf. We gebruiken geen automatische filters. De melder ziet de uitkomst; van wie na een melding iets is verwijderd, ziet de reden. Een eigenaar of beheerder kan ook zonder melding iets verwijderen. Bij een bericht, reactie, chatbericht, activiteit, peiling of voorwerp van een ander schrijft die daar een motivering bij, en die ziet de maker. Reacties die met een bericht mee verdwijnen, en aanmeldingen, stemmen en aanvragen die met een activiteit, peiling of voorwerp mee verdwijnen, krijgen geen eigen motivering.'
				]
			},
			{
				heading: 'Niet eens met een beslissing?',
				text: [
					'Besliste je groep, bespreek het dan met de beheerders. Je kunt ons ook altijd schrijven via het contactpunt in het impressum, of naar de rechter gaan.'
				]
			}
		],
		updated: 'Stand: 26 december 2026.'
	},
	en: {
		title: 'Terms',
		sections: [
			{
				heading: 'What is not allowed',
				text: [
					'You do not post anything criminal or unlawful, anything that insults, threatens or bullies someone, anyone’s data or photos without their consent, or advertising or spam.'
				]
			},
			{
				heading: 'Reporting',
				text: [
					'Every member can report a message, reply or chat message. The group’s owner and admins see what was reported and why, not who reported it.'
				]
			},
			{
				heading: 'Deciding',
				text: [
					'After a report, an owner or admin, so a person, decides whether something stays or is removed, and gives reasons. If the group has not decided after seven days, we can decide. We handle reports made through the form without an account ourselves. We use no automatic filters. The person who reported it sees the outcome; the person whose content was removed after a report sees the reason. An owner or admin can also remove something without a report. For someone else’s message, reply, chat message, activity, poll or item they give reasons, which the person who made it sees. Replies that go along with a deleted message, and sign-ups, votes and requests that go along with a deleted activity, poll or item, get no reasons of their own.'
				]
			},
			{
				heading: 'Do you disagree with a decision?',
				text: [
					'If your group decided, discuss it with the admins. You can also always write to us through the point of contact in the Impressum, or go to court.'
				]
			}
		],
		updated: 'Last updated: 26 December 2026.'
	}
};

/** § 5 DDG. The German version is the binding one and is always shown. */
export const impressumGerman = {
	intro: 'Angaben gemäß § 5 DDG',
	address: ['Pieter Regoort (Pantoffel)', 'Marchlewskistraße 63', '10243 Berlin', 'Deutschland'],
	contact: 'Kontakt',
	form: 'Kontaktformular',
	dsa: 'Kontaktstelle nach Art. 11 und 12 DSA',
	languages: 'Sprachen: Deutsch, Englisch, Niederländisch.'
};

export const impressumTranslation: Record<
	LegalLang | 'fr' | 'es' | 'it',
	typeof impressumGerman & { heading: string; note: string }
> = {
	nl: {
		heading: 'Nederlandse vertaling',
		note: 'De Duitse versie is bepalend.',
		intro: 'Gegevens volgens § 5 DDG',
		address: ['Pieter Regoort (Pantoffel)', 'Marchlewskistraße 63', '10243 Berlijn', 'Duitsland'],
		contact: 'Contact',
		form: 'contactformulier',
		dsa: 'Contactpunt volgens art. 11 en 12 DSA',
		languages: 'Talen: Duits, Engels, Nederlands.'
	},
	en: {
		heading: 'English translation',
		note: 'The German version prevails.',
		intro: 'Information under § 5 DDG',
		address: ['Pieter Regoort (Pantoffel)', 'Marchlewskistraße 63', '10243 Berlin', 'Germany'],
		contact: 'Contact',
		form: 'contact form',
		dsa: 'Point of contact under Art. 11 and 12 DSA',
		languages: 'Languages: German, English, Dutch.'
	},
	fr: {
		heading: 'Traduction française',
		note: 'La version allemande fait foi.',
		intro: 'Informations selon § 5 DDG',
		address: ['Pieter Regoort (Pantoffel)', 'Marchlewskistraße 63', '10243 Berlin', 'Allemagne'],
		contact: 'Contact',
		form: 'formulaire de contact',
		dsa: 'Point de contact selon les art. 11 et 12 DSA',
		languages: 'Langues : allemand, anglais, néerlandais.'
	},
	es: {
		heading: 'Traducción al español',
		note: 'Prevalece la versión alemana.',
		intro: 'Datos conforme al § 5 DDG',
		address: ['Pieter Regoort (Pantoffel)', 'Marchlewskistraße 63', '10243 Berlín', 'Alemania'],
		contact: 'Contacto',
		form: 'formulario de contacto',
		dsa: 'Punto de contacto conforme a los arts. 11 y 12 DSA',
		languages: 'Idiomas: alemán, inglés, neerlandés.'
	},
	it: {
		heading: 'Traduzione italiana',
		note: 'Fa fede la versione tedesca.',
		intro: 'Informazioni ai sensi del § 5 DDG',
		address: ['Pieter Regoort (Pantoffel)', 'Marchlewskistraße 63', '10243 Berlino', 'Germania'],
		contact: 'Contatto',
		form: 'modulo di contatto',
		dsa: 'Punto di contatto ai sensi degli artt. 11 e 12 DSA',
		languages: 'Lingue: tedesco, inglese, olandese.'
	}
};
