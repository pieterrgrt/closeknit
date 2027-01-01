// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Lang } from './login.js';

export const exportText = {
	nl: {
		downloadGroup: 'Groepsgegevens downloaden'
	},
	en: {
		downloadGroup: 'Download group data'
	},
	de: {
		downloadGroup: 'Daten der Gruppe herunterladen'
	},
	fr: {
		downloadGroup: 'Télécharger les données du groupe'
	}
} satisfies Record<Lang, Record<string, string>>;
