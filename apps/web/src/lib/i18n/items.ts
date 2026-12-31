// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the lending corner, in Dutch, English, German and French; see login.ts. */

import type { ItemKind, ItemStatus } from '@closeknit/db';
import type { Lang } from './login.js';

const nl = {
	title: 'Uitleenhoek',
	write: 'Iets aanbieden',
	itemTitle: 'Wat is het?',
	description: 'Beschrijving',
	optional: 'mag leeg blijven',
	kind: 'Wat wil je ermee?',
	kinds: { lend: 'Uitlenen', give: 'Weggeven' } as Record<ItemKind, string>,
	kindTags: { lend: 'Te leen', give: 'Weg te geven' } as Record<ItemKind, string>,
	publish: 'Plaatsen',
	filter: 'Laat zien',
	search: 'Zoeken',
	searchButton: 'Zoeken',
	all: 'Alles',
	mine: 'Van mij',
	ownerLeft: 'Wie dit aanbood, zit niet meer in de groep.',
	empty: 'Er staat niets in de uitleenhoek.',
	noSearchResults: 'Niets gevonden.',
	back: 'Terug naar de uitleenhoek',
	edit: 'Bewerken',
	status: 'Status',
	statuses: {
		available: 'Beschikbaar',
		reserved: 'Gereserveerd',
		lent: 'Uitgeleend',
		gone: 'Weg'
	} as Record<ItemStatus, string>,
	statusHint:
		'Wat weg is, zie alleen jij nog: dertig dagen in de lijst, en daarna onder ‘Van mij’.',
	save: 'Opslaan',
	requests: 'Aanvragen',
	requestCount: (n: number) => (n === 1 ? '1 aanvraag' : `${n} aanvragen`),
	noRequests: 'Nog geen aanvragen.',
	ask: { lend: 'Lenen', give: 'Ik wil het' } as Record<ItemKind, string>,
	message: 'Bericht',
	askHint: 'Alleen de eigenaar ziet je aanvraag, met je naam. Spreek samen af hoe je het ophaalt.',
	send: 'Aanvragen',
	asked: 'Je hebt dit aangevraagd.',
	withdraw: 'Aanvraag intrekken',
	remove: 'Verwijderen',
	removeItem: 'Voorwerp verwijderen',
	removeWarning: 'Het voorwerp en de aanvragen zijn dan weg. Terughalen kan niet.',
	errors: {
		title: 'Vul in wat het is, in hooguit 100 tekens.',
		description: 'De beschrijving mag hooguit 1000 tekens zijn.',
		kind: 'Kies uitlenen of weggeven.',
		message: 'Het bericht mag hooguit 300 tekens zijn.',
		tooFast: 'Dat waren er veel in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Dat kan niet (meer).'
	}
};

const en: typeof nl = {
	title: 'Lending corner',
	write: 'Offer something',
	itemTitle: 'What is it?',
	description: 'Description',
	optional: 'may be left empty',
	kind: 'What do you want to do with it?',
	kinds: { lend: 'Lend', give: 'Give away' },
	kindTags: { lend: 'To borrow', give: 'To give away' },
	publish: 'Post',
	filter: 'Show',
	search: 'Search',
	searchButton: 'Search',
	all: 'Everything',
	mine: 'Mine',
	ownerLeft: 'Whoever offered this is no longer in the group.',
	empty: 'There is nothing in the lending corner.',
	noSearchResults: 'Nothing found.',
	back: 'Back to the lending corner',
	edit: 'Edit',
	status: 'Status',
	statuses: { available: 'Available', reserved: 'Reserved', lent: 'Lent out', gone: 'Gone' },
	statusHint:
		'What is gone is seen only by you: thirty days in the list, and after that under ‘Mine’.',
	save: 'Save',
	requests: 'Requests',
	requestCount: (n) => (n === 1 ? '1 request' : `${n} requests`),
	noRequests: 'No requests yet.',
	ask: { lend: 'Borrow', give: 'I want it' },
	message: 'Message',
	askHint: 'Only the owner sees your request, with your name. Agree together on how to pick it up.',
	send: 'Send request',
	asked: 'You asked for this.',
	withdraw: 'Withdraw request',
	remove: 'Delete',
	removeItem: 'Delete item',
	removeWarning: 'The item and the requests will be gone. This cannot be undone.',
	errors: {
		title: 'Enter what it is, in at most 100 characters.',
		description: 'The description can be at most 1000 characters.',
		kind: 'Choose lending or giving away.',
		message: 'The message can be at most 300 characters.',
		tooFast: 'That was a lot in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

const de: typeof nl = {
	title: 'Leihecke',
	write: 'Etwas anbieten',
	itemTitle: 'Was ist es?',
	description: 'Beschreibung',
	optional: 'kann leer bleiben',
	kind: 'Was möchtest du damit machen?',
	kinds: { lend: 'Verleihen', give: 'Verschenken' },
	kindTags: { lend: 'Zu verleihen', give: 'Zu verschenken' },
	publish: 'Veröffentlichen',
	filter: 'Anzeigen',
	search: 'Suche',
	searchButton: 'Suchen',
	all: 'Alles',
	mine: 'Von mir',
	ownerLeft: 'Wer das angeboten hat, ist nicht mehr in der Gruppe.',
	empty: 'In der Leihecke gibt es nichts.',
	noSearchResults: 'Nichts gefunden.',
	back: 'Zurück zur Leihecke',
	edit: 'Bearbeiten',
	status: 'Status',
	statuses: { available: 'Verfügbar', reserved: 'Reserviert', lent: 'Verliehen', gone: 'Weg' },
	statusHint: 'Was weg ist, siehst nur noch du: dreißig Tage in der Liste, danach unter „Von mir“.',
	save: 'Speichern',
	requests: 'Anfragen',
	requestCount: (n) => (n === 1 ? '1 Anfrage' : `${n} Anfragen`),
	noRequests: 'Noch keine Anfragen.',
	ask: { lend: 'Ausleihen', give: 'Ich nehme es' },
	message: 'Nachricht',
	askHint:
		'Nur wer es anbietet, sieht deine Anfrage, mit deinem Namen. Sprecht ab, wie du es abholst.',
	send: 'Anfragen',
	asked: 'Du hast das angefragt.',
	withdraw: 'Anfrage zurückziehen',
	remove: 'Löschen',
	removeItem: 'Gegenstand löschen',
	removeWarning:
		'Der Gegenstand und die Anfragen sind dann weg. Das lässt sich nicht rückgängig machen.',
	errors: {
		title: 'Gib in höchstens 100 Zeichen ein, was es ist.',
		description: 'Die Beschreibung darf höchstens 1000 Zeichen lang sein.',
		kind: 'Wähle Verleihen oder Verschenken.',
		message: 'Die Nachricht darf höchstens 300 Zeichen lang sein.',
		tooFast: 'Das war viel in kurzer Zeit. Versuch es in einer Viertelstunde noch einmal.',
		notAllowed: 'Das geht nicht (mehr).'
	}
};

const fr: typeof nl = {
	title: 'Prêt entre voisins',
	write: 'Proposer un objet',
	itemTitle: 'Qu’est-ce que c’est ?',
	description: 'Description',
	optional: 'peut rester vide',
	kind: 'Que voulez-vous en faire ?',
	kinds: { lend: 'Prêter', give: 'Donner' },
	kindTags: { lend: 'À prêter', give: 'À donner' },
	publish: 'Publier',
	filter: 'Afficher',
	search: 'Rechercher',
	searchButton: 'Rechercher',
	all: 'Tout',
	mine: 'Les miens',
	ownerLeft: 'La personne qui proposait cet objet ne fait plus partie du groupe.',
	empty: 'Il n’y a rien dans le prêt entre voisins.',
	noSearchResults: 'Aucun résultat.',
	back: 'Retour au prêt entre voisins',
	edit: 'Modifier',
	status: 'Statut',
	statuses: { available: 'Disponible', reserved: 'Réservé', lent: 'Prêté', gone: 'Parti' },
	statusHint:
		'Ce qui est parti n’est visible que par vous : trente jours dans la liste, ensuite sous « Les miens ».',
	save: 'Enregistrer',
	requests: 'Demandes',
	requestCount: (n) => (n === 1 ? '1 demande' : `${n} demandes`),
	noRequests: 'Pas encore de demande.',
	ask: { lend: 'Emprunter', give: 'Je le veux' },
	message: 'Message',
	askHint:
		'Seul le propriétaire voit votre demande, avec votre nom. Convenez ensemble de la façon de le récupérer.',
	send: 'Demander',
	asked: 'Vous avez demandé cet objet.',
	withdraw: 'Retirer la demande',
	remove: 'Supprimer',
	removeItem: 'Supprimer l’objet',
	removeWarning: 'L’objet et les demandes disparaîtront. Cette action est irréversible.',
	errors: {
		title: 'Indiquez ce que c’est, en 100 caractères au maximum.',
		description: 'La description peut comporter 1000 caractères au maximum.',
		kind: 'Choisissez prêter ou donner.',
		message: 'Le message peut comporter 300 caractères au maximum.',
		tooFast: 'Cela a fait beaucoup en peu de temps. Réessayez dans un quart d’heure.',
		notAllowed: 'Ce n’est pas possible (plus).'
	}
};

export const itemText: Record<Lang, typeof nl> = { nl, en, de, fr };
