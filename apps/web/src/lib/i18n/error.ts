// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Texts for the error page, in Dutch and English; see login.ts. */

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

export const errorText = { nl, en } satisfies Record<Lang, typeof nl>;
