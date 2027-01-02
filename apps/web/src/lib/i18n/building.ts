// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the page about the building, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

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

const es: typeof nl = {
	title: 'Sobre el edificio',
	fields: {
		emergency: 'Números de emergencia',
		contacts: 'Personas de contacto',
		houseRules: 'Normas de la casa',
		wasteSchedule: 'Recogida de residuos'
	},
	empty: 'Aquí todavía no hay nada.',
	updated: (day) => `Última modificación el ${day}`,
	edit: 'Editar',
	hint: 'Todos los miembros del grupo pueden leer esto. Añade nombres y números de teléfono solo si esas personas están de acuerdo.',
	save: 'Guardar',
	errors: {
		tooLong: (field, max) => `El texto de «${field}» es demasiado largo: caben ${max} caracteres.`,
		tooFast:
			'Has cambiado esto muchas veces en poco tiempo. Vuelve a intentarlo dentro de un cuarto de hora.',
		notAllowed: 'Solo el propietario y los administradores del grupo pueden cambiar esto.'
	}
};

const it: typeof nl = {
	title: 'Sull’edificio',
	fields: {
		emergency: 'Numeri di emergenza',
		contacts: 'Persone di contatto',
		houseRules: 'Regole della casa',
		wasteSchedule: 'Raccolta dei rifiuti'
	},
	empty: 'Qui non c’è ancora niente.',
	updated: (day) => `Ultima modifica il ${day}`,
	edit: 'Modifica',
	hint: 'Tutti i membri del gruppo possono leggerlo. Inserisci nomi e numeri di telefono solo se queste persone sono d’accordo.',
	save: 'Salva',
	errors: {
		tooLong: (field, max) => `Il testo di «${field}» è troppo lungo: ci stanno ${max} caratteri.`,
		tooFast: 'Hai modificato questo spesso in poco tempo. Riprova tra un quarto d’ora.',
		notAllowed: 'Solo il proprietario e gli amministratori del gruppo possono modificarlo.'
	}
};

export const buildingText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };
