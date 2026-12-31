// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the notice board, in Dutch, English, German and French; see login.ts. */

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
	urgent: 'Dringend',
	urgentLabel: 'Dringend: stuur meteen een e-mail',
	urgentHint:
		'Iedereen voor wie het bericht is, krijgt meteen een e-mail met je naam en de titel. Alleen voor wat niet kan wachten, zoals een lekkage. Hooguit drie keer per dag.',
	publish: 'Plaatsen',
	filter: 'Laat zien',
	search: 'Zoeken',
	searchButton: 'Zoeken',
	all: 'Alles',
	pinned: 'Vastgezet',
	edit: 'Bewerken',
	save: 'Opslaan',
	edited: (when: string) => `bewerkt ${when}`,
	forFloor: (name: string) => `Voor ${name}`,
	noName: 'Zonder naam',
	unitShort: (unit: string) => `nr. ${unit}`,
	replies: (n: number) => (n === 0 ? 'Reageren' : n === 1 ? '1 reactie' : `${n} reacties`),
	repliesLabel: (title: string) => `bij ${title}`,
	empty: 'Er staat nog niets op het prikbord.',
	emptyFloor: 'Er staat niets voor deze verdieping.',
	noSearchResults: 'Niets gevonden.',
	older: 'Oudere berichten',
	newest: 'Nieuwste berichten',
	back: 'Terug naar het prikbord',
	comments: 'Reacties',
	reply: 'Reactie',
	editReply: 'Reactie bewerken',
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
		tooUrgent:
			'Er is vandaag al te vaak iets dringends geplaatst. Zet het vinkje bij Dringend uit om het bericht zonder e-mail te plaatsen.',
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
	urgent: 'Urgent',
	urgentLabel: 'Urgent: send an e-mail at once',
	urgentHint:
		'Everyone the message is for gets an e-mail at once, with your name and the title. Only for what cannot wait, such as a leak. At most three times a day.',
	publish: 'Post',
	filter: 'Show',
	search: 'Search',
	searchButton: 'Search',
	all: 'Everything',
	pinned: 'Pinned',
	edit: 'Edit',
	save: 'Save',
	edited: (when) => `edited ${when}`,
	forFloor: (name) => `For ${name}`,
	noName: 'No name',
	unitShort: (unit) => `no. ${unit}`,
	replies: (n) => (n === 0 ? 'Reply' : n === 1 ? '1 reply' : `${n} replies`),
	repliesLabel: (title) => `to ${title}`,
	empty: 'There is nothing on the notice board yet.',
	emptyFloor: 'There is nothing for this floor.',
	noSearchResults: 'Nothing found.',
	older: 'Older messages',
	newest: 'Newest messages',
	back: 'Back to the notice board',
	comments: 'Replies',
	reply: 'Reply',
	editReply: 'Edit reply',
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
		tooUrgent:
			'Too much was marked urgent today. Clear the box at Urgent to post the message without an e-mail.',
		tooFast: 'You posted a lot in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

const de: typeof nl = {
	title: 'Pinnwand',
	write: 'Nachricht schreiben',
	postTitle: 'Titel',
	postBody: 'Nachricht',
	optional: 'kann leer bleiben',
	audience: 'Für',
	everyone: 'Ganze Gruppe',
	audienceHint: 'Alle in der Gruppe können sie lesen, auch wenn sie für eine Etage ist.',
	urgent: 'Dringend',
	urgentLabel: 'Dringend: sofort eine E-Mail schicken',
	urgentHint:
		'Alle, für die die Nachricht ist, bekommen sofort eine E-Mail mit deinem Namen und dem Titel. Nur für Dinge, die nicht warten können, etwa ein Wasserschaden. Höchstens dreimal am Tag.',
	publish: 'Veröffentlichen',
	filter: 'Anzeigen',
	search: 'Suche',
	searchButton: 'Suchen',
	all: 'Alles',
	pinned: 'Angeheftet',
	edit: 'Bearbeiten',
	save: 'Speichern',
	edited: (when) => `bearbeitet am ${when}`,
	forFloor: (name) => `Für ${name}`,
	noName: 'Ohne Namen',
	unitShort: (unit) => `Nr. ${unit}`,
	replies: (n) => (n === 0 ? 'Antworten' : n === 1 ? '1 Antwort' : `${n} Antworten`),
	repliesLabel: (title) => `zu ${title}`,
	empty: 'An der Pinnwand hängt noch nichts.',
	emptyFloor: 'Für diese Etage gibt es nichts.',
	noSearchResults: 'Nichts gefunden.',
	older: 'Ältere Nachrichten',
	newest: 'Neueste Nachrichten',
	back: 'Zurück zur Pinnwand',
	comments: 'Antworten',
	reply: 'Antwort',
	editReply: 'Antwort bearbeiten',
	noComments: 'Noch keine Antworten.',
	pin: 'Anheften',
	unpin: 'Lösen',
	remove: 'Löschen',
	removePost: 'Nachricht löschen',
	removePostWarning:
		'Die Nachricht und die Antworten sind dann weg. Das lässt sich nicht rückgängig machen.',
	removeComment: (name) => `Antwort von ${name} löschen`,
	errors: {
		title: 'Gib einen Titel mit höchstens 120 Zeichen ein.',
		body: 'Die Nachricht darf höchstens 5000 Zeichen lang sein.',
		comment: 'Gib eine Antwort mit höchstens 2000 Zeichen ein.',
		tooUrgent:
			'Heute wurde schon zu oft etwas als dringend markiert. Entferne das Häkchen bei Dringend, um die Nachricht ohne E-Mail zu veröffentlichen.',
		tooFast:
			'Du hast in kurzer Zeit viel veröffentlicht. Versuch es in einer Viertelstunde noch einmal.',
		notAllowed: 'Das geht nicht (mehr).'
	}
};

const fr: typeof nl = {
	title: 'Tableau d’affichage',
	write: 'Écrire un message',
	postTitle: 'Titre',
	postBody: 'Message',
	optional: 'peut rester vide',
	audience: 'Pour',
	everyone: 'Tout le groupe',
	audienceHint: 'Tout le monde dans le groupe peut le lire, même si c’est pour un seul étage.',
	urgent: 'Urgent',
	urgentLabel: 'Urgent : envoyer tout de suite un e-mail',
	urgentHint:
		'Toutes les personnes à qui le message s’adresse reçoivent tout de suite un e-mail avec votre nom et le titre. Uniquement pour ce qui ne peut pas attendre, comme une fuite. Trois fois par jour au maximum.',
	publish: 'Publier',
	filter: 'Afficher',
	search: 'Rechercher',
	searchButton: 'Rechercher',
	all: 'Tout',
	pinned: 'Épinglé',
	edit: 'Modifier',
	save: 'Enregistrer',
	edited: (when) => `modifié ${when}`,
	forFloor: (name) => `Pour ${name}`,
	noName: 'Sans nom',
	unitShort: (unit) => `n° ${unit}`,
	replies: (n) => (n === 0 ? 'Répondre' : n === 1 ? '1 réponse' : `${n} réponses`),
	repliesLabel: (title) => `à ${title}`,
	empty: 'Il n’y a encore rien sur le tableau d’affichage.',
	emptyFloor: 'Il n’y a rien pour cet étage.',
	noSearchResults: 'Aucun résultat.',
	older: 'Messages plus anciens',
	newest: 'Messages plus récents',
	back: 'Retour au tableau d’affichage',
	comments: 'Réponses',
	reply: 'Réponse',
	editReply: 'Modifier la réponse',
	noComments: 'Pas encore de réponse.',
	pin: 'Épingler',
	unpin: 'Détacher',
	remove: 'Supprimer',
	removePost: 'Supprimer le message',
	removePostWarning: 'Le message et ses réponses disparaîtront. Cette action est irréversible.',
	removeComment: (name) => `Supprimer la réponse de ${name}`,
	errors: {
		title: 'Saisissez un titre de 120 caractères au maximum.',
		body: 'Le message peut comporter 5000 caractères au maximum.',
		comment: 'Saisissez une réponse de 2000 caractères au maximum.',
		tooUrgent:
			'Trop de messages urgents ont été publiés aujourd’hui. Décochez la case Urgent pour publier le message sans e-mail.',
		tooFast:
			'Vous avez publié beaucoup de choses en peu de temps. Réessayez dans un quart d’heure.',
		notAllowed: 'Ce n’est pas possible (plus).'
	}
};

export const boardText: Record<Lang, typeof nl> = { nl, en, de, fr };

/**
 * The e-mail about an urgent message, in both languages: nobody chose theirs yet.
 * It has the title but not the text, which stays in the group.
 */
export function urgentMail(message: {
	group: string;
	author: string | null;
	title: string;
	link: string;
}): { subject: string; text: string } {
	const { group, author, title, link } = message;
	return {
		subject: `Dringend / Urgent: ${title}`,
		text: [
			`${author ?? 'Iemand'} plaatste iets dringends op het prikbord van ${group}:`,
			title,
			`Lees het bericht:\n${link}`,
			'Je krijgt deze e-mail omdat je lid bent van deze groep.',
			'--',
			`${author ?? 'Someone'} posted something urgent on the notice board of ${group}:`,
			title,
			`Read the message:\n${link}`,
			'You get this e-mail because you are a member of this group.'
		].join('\n\n')
	};
}
