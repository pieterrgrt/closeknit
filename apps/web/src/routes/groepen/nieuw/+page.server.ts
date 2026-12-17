// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	TOO_MANY_GROUPS,
	createGroup,
	getDisplayName,
	hasSqlState,
	setDisplayName,
	type GroupType
} from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { LIMITS, checkSlug, cleanLine, parseFloors, slugify } from '#lib/group-input.js';
import type { GroupError } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireUser } from '#lib/server/group.js';
import { siteRoot } from '#lib/server/site.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = requireUser(locals, url);
	return {
		lang: locals.lang,
		host: siteRoot(url, ORIGIN).host,
		displayName: await getDisplayName(getDb(), userId)
	};
};

const TYPES: readonly GroupType[] = ['building', 'association', 'other'];

export const actions: Actions = {
	default: async ({ request, locals, url }) => {
		const userId = requireUser(locals, url);
		const form = await request.formData();
		const text = (key: string) => String(form.get(key) ?? '');
		const values = {
			name: text('name'),
			slug: text('slug').trim().toLowerCase(),
			type: TYPES.find((type) => type === text('type')) ?? 'building',
			floors: text('floors'),
			requireApproval: form.has('requireApproval'),
			displayName: text('displayName')
		};
		const refuse = (status: number, field: keyof typeof values, error: GroupError) =>
			fail(status, { values, field, error });

		const name = cleanLine(values.name, LIMITS.name);
		if (!name) return refuse(400, 'name', 'name');
		const slug = values.slug || slugify(name);
		const problem = checkSlug(slug);
		if (problem) return refuse(400, 'slug', problem);
		const floors = parseFloors(values.floors);
		if (!floors) return refuse(400, 'floors', 'floors');
		const displayName = cleanLine(values.displayName, LIMITS.displayName);
		if (!displayName) return refuse(400, 'displayName', 'displayName');

		try {
			await createGroup(getDb(), userId, {
				slug,
				name,
				type: values.type,
				requireApproval: values.requireApproval,
				floors
			});
		} catch (cause) {
			if (hasSqlState(cause, '23505')) return refuse(409, 'slug', 'slugTaken');
			if (hasSqlState(cause, TOO_MANY_GROUPS)) return refuse(403, 'name', 'tooManyGroups');
			throw cause;
		}
		await setDisplayName(getDb(), userId, displayName);
		// Not straight to the group: the form-action policy stops a form at another host.
		redirect(303, `/groepen${langQuery(url)}`);
	}
};
