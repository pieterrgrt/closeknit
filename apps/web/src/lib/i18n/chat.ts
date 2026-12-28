// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the chat, in Dutch and English; see login.ts. */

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

export const chatText: Record<Lang, typeof nl> = { nl, en };
