// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the foot of every page, in Dutch, English, German, French, Spanish and Italian; see login.ts. */

import type { Lang } from './login.js';

const nl = {
	about: 'Open source, gehost in Europa.',
	source: 'Broncode',
	legal: 'Juridisch',
	privacy: 'Privacy',
	terms: 'Voorwaarden',
	contact: 'Contact',
	report: 'Melden'
};

const en: typeof nl = {
	about: 'Open source, hosted in Europe.',
	source: 'Source code',
	legal: 'Legal',
	privacy: 'Privacy',
	terms: 'Terms',
	contact: 'Contact',
	report: 'Report'
};

const de: typeof nl = {
	about: 'Open Source, gehostet in Europa.',
	source: 'Quellcode',
	legal: 'Rechtliches',
	privacy: 'Datenschutz',
	terms: 'Nutzungsbedingungen',
	contact: 'Kontakt',
	report: 'Melden'
};

const fr: typeof nl = {
	about: 'Open source, hébergé en Europe.',
	source: 'Code source',
	legal: 'Mentions légales',
	privacy: 'Confidentialité',
	terms: 'Conditions',
	contact: 'Contact',
	report: 'Signaler'
};

const es: typeof nl = {
	about: 'Código abierto, alojado en Europa.',
	source: 'Código fuente',
	legal: 'Información legal',
	privacy: 'Privacidad',
	terms: 'Condiciones',
	contact: 'Contacto',
	report: 'Denunciar'
};

const it: typeof nl = {
	about: 'Open source, ospitato in Europa.',
	source: 'Codice sorgente',
	legal: 'Note legali',
	privacy: 'Privacy',
	terms: 'Condizioni',
	contact: 'Contatti',
	report: 'Segnala'
};

export const footerText: Record<Lang, typeof nl> = { nl, en, de, fr, es, it };
