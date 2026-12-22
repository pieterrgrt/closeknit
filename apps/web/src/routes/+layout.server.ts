// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { LayoutServerLoad } from './$types';

/** The language, for the error page; pages choose their own data on top of this. */
export const load: LayoutServerLoad = ({ locals }) => ({ lang: locals.lang });
