// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the foot of every page, in Dutch, English and German; see login.ts. */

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

export const footerText: Record<Lang, typeof nl> = { nl, en, de };
