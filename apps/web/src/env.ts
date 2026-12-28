// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { defineEnvVars } from '@sveltejs/kit/env';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	DATABASE_URL: {
		description:
			'Connection string for the restricted app role, which is subject to Row Level Security.',
		// Optional so `vite build` works without a database; db.ts insists on it at startup.
		schema: optional
	},
	ORIGIN: {
		description:
			'Public address of the app without a trailing slash, e.g. https://pantoffel.app. Sign-in links point here, never to a Host header.',
		schema: optional
	},
	SMTP_URL: {
		description:
			'Outgoing mail server for sign-in links and urgent messages, e.g. smtps://user:password@mail.example.eu:465.',
		schema: optional
	},
	MAIL_FROM: {
		description: 'Sender of all e-mail, e.g. "Pantoffel <noreply@pantoffel.app>".',
		schema: optional
	},
	MAIL_LOG_LINKS: {
		description:
			'Set to "true" to write sign-in links and a line per other e-mail to the log instead of sending them when SMTP_URL is empty. Development and tests only.',
		schema: (value) => value === 'true'
	}
});
