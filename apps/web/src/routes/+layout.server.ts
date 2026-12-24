// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { pickLang } from '#lib/i18n/login.js';
import type { LayoutServerLoad } from './$types';

/** The language, for the error page; pages choose their own data on top of this. */
export const load: LayoutServerLoad = ({ url, request }) => ({
	// Reading the query here makes the layout rerun when the language switch changes it
	// on the client. The hook uses the same rule on the server.
	lang: pickLang(url.searchParams.get('lang'), request.headers.get('accept-language'))
});
