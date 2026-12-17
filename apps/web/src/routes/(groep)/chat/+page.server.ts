// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { listSubgroups } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { requireGroup } from '#lib/server/group.js';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope } = requireGroup(locals, url);
	// Only the floors you are on: the chat of another floor is closed to you.
	const floors = (await listSubgroups(getDb(), scope))
		.filter((f) => f.mine)
		.map(({ id, name }) => ({ id, name }));
	return { floors };
};
