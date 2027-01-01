// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the chat, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	title: 'Chat',
	channels: 'Gesprekken',
	wholeGroup: 'Hele groep',
	wholeGroupNote: 'Voor iedereen in de groep',
	floorNote: 'Alleen voor wie op deze verdieping woont',
	noFloor: 'Kies op de pagina Groep je verdieping; dan staat de chat van die verdieping hier ook.',
	back: 'Alle gesprekken',
	empty: 'Nog geen berichten.',
	search: 'Zoeken',
	searchButton: 'Zoeken',
	noSearchResults: (q: string) => `Geen berichten gevonden voor ‘${q}’.`,
	clearSearch: 'Wis zoekopdracht',
	older: 'Oudere berichten',
	newest: 'Nieuwste berichten',
	message: (channel: string) => `Bericht aan ${channel}`,
	send: 'Versturen',
	you: 'Jij',
	edit: 'Bewerken',
	save: 'Opslaan',
	editMessage: 'Bericht bewerken',
	edited: (when: string) => `bewerkt ${when}`,
	remove: (name: string) => `Bericht van ${name} verwijderen`,
	removeOwn: 'Mijn bericht verwijderen',
	errors: {
		message: 'Vul een bericht in van hooguit 2000 tekens.',
		tooFast:
			'Je hebt veel berichten gestuurd in korte tijd. Probeer het over een kwartier opnieuw.',
		notAllowed: 'Dat kan niet (meer).'
	}
};

const en: typeof nl = {
	title: 'Chat',
	channels: 'Conversations',
	wholeGroup: 'Whole group',
	wholeGroupNote: 'For everyone in the group',
	floorNote: 'Only for who lives on this floor',
	noFloor: 'Choose your floor on the Group page; then the chat of that floor shows here too.',
	back: 'All conversations',
	empty: 'No messages yet.',
	search: 'Search',
	searchButton: 'Search',
	noSearchResults: (q) => `No messages found for ‘${q}’.`,
	clearSearch: 'Clear search',
	older: 'Older messages',
	newest: 'Newest messages',
	message: (channel) => `Message to ${channel}`,
	send: 'Send',
	you: 'You',
	edit: 'Edit',
	save: 'Save',
	editMessage: 'Edit message',
	edited: (when) => `edited ${when}`,
	remove: (name) => `Delete the message by ${name}`,
	removeOwn: 'Delete my message',
	errors: {
		message: 'Enter a message of at most 2000 characters.',
		tooFast: 'You sent a lot of messages in a short time. Try again in a quarter of an hour.',
		notAllowed: 'That is not possible (any more).'
	}
};

const de: typeof nl = {
	title: 'Chat',
	channels: 'Unterhaltungen',
	wholeGroup: 'Ganze Gruppe',
	wholeGroupNote: 'Für alle in der Gruppe',
	floorNote: 'Nur für die, die auf dieser Etage wohnen',
	noFloor: 'Wähle auf der Seite Gruppe deine Etage; dann erscheint ihr Chat auch hier.',
	back: 'Alle Unterhaltungen',
	empty: 'Noch keine Nachrichten.',
	search: 'Suche',
	searchButton: 'Suchen',
	noSearchResults: (q) => `Keine Nachrichten gefunden für „${q}“.`,
	clearSearch: 'Suche löschen',
	older: 'Ältere Nachrichten',
	newest: 'Neueste Nachrichten',
	message: (channel) => `Nachricht an ${channel}`,
	send: 'Senden',
	you: 'Du',
	edit: 'Bearbeiten',
	save: 'Speichern',
	editMessage: 'Nachricht bearbeiten',
	edited: (when) => `bearbeitet am ${when}`,
	remove: (name) => `Nachricht von ${name} löschen`,
	removeOwn: 'Meine Nachricht löschen',
	errors: {
		message: 'Gib eine Nachricht mit höchstens 2000 Zeichen ein.',
		tooFast:
			'Du hast in kurzer Zeit viele Nachrichten gesendet. Versuch es in einer Viertelstunde noch einmal.',
		notAllowed: 'Das geht nicht (mehr).'
	}
};

const fr: typeof nl = {
	title: 'Chat',
	channels: 'Conversations',
	wholeGroup: 'Tout le groupe',
	wholeGroupNote: 'Pour tout le monde dans le groupe',
	floorNote: 'Uniquement pour les personnes qui habitent à cet étage',
	noFloor:
		'Choisissez votre étage sur la page Groupe ; la discussion de cet étage apparaîtra alors ici aussi.',
	back: 'Toutes les conversations',
	empty: 'Pas encore de message.',
	search: 'Rechercher',
	searchButton: 'Rechercher',
	noSearchResults: (q) => `Aucun message trouvé pour « ${q} ».`,
	clearSearch: 'Effacer la recherche',
	older: 'Messages plus anciens',
	newest: 'Messages plus récents',
	message: (channel) => `Message à ${channel}`,
	send: 'Envoyer',
	you: 'Vous',
	edit: 'Modifier',
	save: 'Enregistrer',
	editMessage: 'Modifier le message',
	edited: (when) => `modifié ${when}`,
	remove: (name) => `Supprimer le message de ${name}`,
	removeOwn: 'Supprimer mon message',
	errors: {
		message: 'Saisissez un message de 2000 caractères au maximum.',
		tooFast:
			'Vous avez envoyé beaucoup de messages en peu de temps. Réessayez dans un quart d’heure.',
		notAllowed: 'Ce n’est pas possible (plus).'
	}
};

const es: typeof nl = {
	title: 'Chat',
	channels: 'Conversaciones',
	wholeGroup: 'Todo el grupo',
	wholeGroupNote: 'Para todas las personas del grupo',
	floorNote: 'Solo para quienes viven en esta planta',
	noFloor:
		'Elige tu planta en la página Grupo; entonces el chat de esa planta también aparecerá aquí.',
	back: 'Todas las conversaciones',
	empty: 'Todavía no hay mensajes.',
	search: 'Buscar',
	searchButton: 'Buscar',
	noSearchResults: (q) => `No se han encontrado mensajes de ‘${q}’.`,
	clearSearch: 'Borrar búsqueda',
	older: 'Mensajes más antiguos',
	newest: 'Mensajes más recientes',
	message: (channel) => `Mensaje para ${channel}`,
	send: 'Enviar',
	you: 'Tú',
	edit: 'Editar',
	save: 'Guardar',
	editMessage: 'Editar mensaje',
	edited: (when) => `editado ${when}`,
	remove: (name) => `Eliminar el mensaje de ${name}`,
	removeOwn: 'Eliminar mi mensaje',
	errors: {
		message: 'Escribe un mensaje de como máximo 2000 caracteres.',
		tooFast:
			'Has enviado muchos mensajes en poco tiempo. Inténtalo de nuevo dentro de un cuarto de hora.',
		notAllowed: 'Eso no se puede (ya).'
	}
};

const it: typeof nl = {
	title: 'Chat',
	channels: 'Conversazioni',
	wholeGroup: 'Tutto il gruppo',
	wholeGroupNote: 'Per tutti nel gruppo',
	floorNote: 'Solo per chi abita a questo piano',
	noFloor: 'Scegli il tuo piano nella pagina Gruppo; così anche la chat di quel piano compare qui.',
	back: 'Tutte le conversazioni',
	empty: 'Ancora nessun messaggio.',
	search: 'Cerca',
	searchButton: 'Cerca',
	noSearchResults: (q) => `Nessun messaggio trovato per «${q}».`,
	clearSearch: 'Cancella ricerca',
	older: 'Messaggi più vecchi',
	newest: 'Messaggi più recenti',
	message: (channel) => `Messaggio a ${channel}`,
	send: 'Invia',
	you: 'Tu',
	edit: 'Modifica',
	save: 'Salva',
	editMessage: 'Modifica messaggio',
	edited: (when) => `modificato ${when}`,
	remove: (name) => `Elimina il messaggio di ${name}`,
	removeOwn: 'Elimina il mio messaggio',
	errors: {
		message: 'Inserisci un messaggio di al massimo 2000 caratteri.',
		tooFast: 'Hai inviato molti messaggi in poco tempo. Riprova tra un quarto d’ora.',
		notAllowed: 'Questo non è (più) possibile.'
	}
};

export const chatText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };
