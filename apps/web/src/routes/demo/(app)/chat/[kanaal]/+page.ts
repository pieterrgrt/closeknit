// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error } from '@sveltejs/kit';
import { demoData } from '#lib/demo/data.js';
import { demoText } from '#lib/i18n/demo.js';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ params, parent }) => {
	const { lang } = await parent();
	if (!demoData.nl.channels.some((c) => c.id === params.kanaal)) {
		error(404, demoText[lang].channel.notFound);
	}
	return { id: params.kanaal };
};
