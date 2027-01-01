// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Lang } from './login.js';

export const contactText = {
	nl: {
		title: 'Contact',
		email: 'E-mail',
		name: 'Naam (mag leeg blijven)',
		from: 'E-mailadres',
		message: 'Bericht',
		send: 'Versturen',
		sent: 'Je bericht is verstuurd. Het antwoord komt per mail.',
		use: 'We gebruiken je gegevens alleen om je te antwoorden.',
		invalidEmail: 'Vul een geldig e-mailadres in.',
		invalidMessage: (max: number) => `Schrijf een bericht van hooguit ${max} tekens.`,
		notSent: (address: string) =>
			`Je bericht is niet verstuurd. Probeer het later opnieuw of mail naar ${address}.`
	},
	en: {
		title: 'Contact',
		email: 'E-mail',
		name: 'Name (optional)',
		from: 'E-mail address',
		message: 'Message',
		send: 'Send',
		sent: 'Your message has been sent. The answer will come by e-mail.',
		use: 'We only use your details to answer you.',
		invalidEmail: 'Enter a valid e-mail address.',
		invalidMessage: (max: number) => `Write a message of at most ${max} characters.`,
		notSent: (address: string) => `Your message was not sent. Try again later or e-mail ${address}.`
	},
	de: {
		title: 'Kontakt',
		email: 'E-Mail',
		name: 'Name (kann leer bleiben)',
		from: 'E-Mail-Adresse',
		message: 'Nachricht',
		send: 'Senden',
		sent: 'Deine Nachricht wurde gesendet. Die Antwort kommt per E-Mail.',
		use: 'Wir verwenden deine Daten nur, um dir zu antworten.',
		invalidEmail: 'Gib eine gültige E-Mail-Adresse ein.',
		invalidMessage: (max: number) => `Schreib eine Nachricht mit höchstens ${max} Zeichen.`,
		notSent: (address: string) =>
			`Deine Nachricht wurde nicht gesendet. Versuch es später noch einmal oder schreib an ${address}.`
	},
	fr: {
		title: 'Contact',
		email: 'E-mail',
		name: 'Nom (facultatif)',
		from: 'Adresse e-mail',
		message: 'Message',
		send: 'Envoyer',
		sent: 'Votre message a été envoyé. La réponse arrivera par e-mail.',
		use: 'Nous n’utilisons vos données que pour vous répondre.',
		invalidEmail: 'Saisissez une adresse e-mail valable.',
		invalidMessage: (max: number) => `Écrivez un message de ${max} caractères au maximum.`,
		notSent: (address: string) =>
			`Votre message n’a pas été envoyé. Réessayez plus tard ou écrivez à ${address}.`
	}
} satisfies Record<Lang, unknown>;
