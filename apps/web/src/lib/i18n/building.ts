// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the page about the building, in Dutch, English, German and French; see login.ts. */

import type { BuildingField } from '@closeknit/db';
import type { Lang } from './login.js';

const nl = {
	title: 'Over het gebouw',
	fields: {
		emergency: 'Noodnummers',
		contacts: 'Contactpersonen',
		houseRules: 'Huisregels',
		wasteSchedule: 'Afvalschema'
	} satisfies Record<BuildingField, string>,
	empty: 'Hier staat nog niets.',
	updated: (day: string) => `Laatst gewijzigd op ${day}`,
	edit: 'Bewerken',
	hint: 'Alle leden van de groep lezen dit. Zet namen en telefoonnummers er alleen in als die mensen dat goed vinden.',
	save: 'Opslaan',
	errors: {
		tooLong: (field: string, max: number) =>
			`De tekst bij ${field} is te lang: er passen ${max} tekens in.`,
		tooFast: 'Je hebt dit vaak gewijzigd in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Alleen de eigenaar en de beheerders van de groep kunnen dit wijzigen.'
	}
};

const en: typeof nl = {
	title: 'About the building',
	fields: {
		emergency: 'Emergency numbers',
		contacts: 'Contacts',
		houseRules: 'House rules',
		wasteSchedule: 'Waste collection'
	},
	empty: 'Nothing here yet.',
	updated: (day) => `Last changed on ${day}`,
	edit: 'Edit',
	hint: 'Every member of the group can read this. Only add names and phone numbers if those people agree.',
	save: 'Save',
	errors: {
		tooLong: (field, max) => `The text under ${field} is too long: it can have ${max} characters.`,
		tooFast: 'You have changed this often in a short time. Try again in fifteen minutes.',
		notAllowed: 'Only the owner and the admins of the group can change this.'
	}
};

const de: typeof nl = {
	title: 'Über das Gebäude',
	fields: {
		emergency: 'Notrufnummern',
		contacts: 'Kontakte',
		houseRules: 'Hausordnung',
		wasteSchedule: 'Müllabfuhr'
	},
	empty: 'Hier steht noch nichts.',
	updated: (day) => `Zuletzt geändert am ${day}`,
	edit: 'Bearbeiten',
	hint: 'Alle Mitglieder der Gruppe können das lesen. Trage Namen und Telefonnummern nur ein, wenn die Personen einverstanden sind.',
	save: 'Speichern',
	errors: {
		tooLong: (field, max) => `Der Text unter „${field}“ ist zu lang: Er darf ${max} Zeichen haben.`,
		tooFast:
			'Du hast das in kurzer Zeit oft geändert. Versuche es in einer Viertelstunde noch einmal.',
		notAllowed: 'Nur die Eigentümerin oder der Eigentümer und die Admins können das ändern.'
	}
};

const fr: typeof nl = {
	title: 'À propos de l’immeuble',
	fields: {
		emergency: 'Numéros d’urgence',
		contacts: 'Contacts',
		houseRules: 'Règlement intérieur',
		wasteSchedule: 'Collecte des déchets'
	},
	empty: 'Il n’y a encore rien ici.',
	updated: (day) => `Dernière modification le ${day}`,
	edit: 'Modifier',
	hint: 'Tous les membres du groupe peuvent lire ces informations. N’ajoutez des noms et des numéros de téléphone qu’avec l’accord des personnes concernées.',
	save: 'Enregistrer',
	errors: {
		tooLong: (field, max) =>
			`Le texte sous « ${field} » est trop long : il peut compter ${max} caractères.`,
		tooFast:
			'Vous avez modifié ces informations souvent en peu de temps. Réessayez dans un quart d’heure.',
		notAllowed: 'Seuls le propriétaire et les administrateurs du groupe peuvent modifier ceci.'
	}
};

export const buildingText: Record<Lang, typeof nl> = { nl, en, de, fr };
