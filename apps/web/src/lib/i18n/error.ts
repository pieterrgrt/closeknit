// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the error page, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	missing: 'Deze pagina bestaat niet.',
	failed: 'Er ging iets mis. Probeer het opnieuw.',
	home: 'Naar het begin'
};

const en: typeof nl = {
	missing: 'This page does not exist.',
	failed: 'Something went wrong. Try again.',
	home: 'To the start'
};

const de: typeof nl = {
	missing: 'Diese Seite gibt es nicht.',
	failed: 'Etwas ist schiefgegangen. Versuch es noch einmal.',
	home: 'Zum Anfang'
};

const fr: typeof nl = {
	missing: 'Cette page n’existe pas.',
	failed: 'Quelque chose s’est mal passé. Réessayez.',
	home: 'Vers le début'
};

const es: typeof nl = {
	missing: 'Esta página no existe.',
	failed: 'Algo ha salido mal. Inténtalo de nuevo.',
	home: 'Al principio'
};

const it: typeof nl = {
	missing: 'Questa pagina non esiste.',
	failed: 'Qualcosa è andato storto. Riprova.',
	home: 'All’inizio'
};

export const errorText = { nl, en, de, fr, es, it } satisfies Record<Lang, typeof nl>;
