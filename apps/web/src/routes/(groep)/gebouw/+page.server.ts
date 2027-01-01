// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	BUILDING_FIELDS,
	getBuildingInfo,
	hasSqlState,
	saveBuildingInfo,
	type BuildingField,
	type BuildingTexts
} from '@closeknit/db';
import { LIMITS, cleanText } from '#lib/group-input.js';
import { formatDay } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { buildingEditsPerUser } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals }) => {
	const { scope } = requireGroup(locals);
	const info = await getBuildingInfo(getDb(), scope);
	return {
		blocks: BUILDING_FIELDS.map((field) => ({ field, text: info?.[field] ?? '' })),
		updated: info && formatDay(info.updatedAt, locals.lang)
	};
};

export const actions: Actions = {
	save: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const data = await request.formData();
		const typed = {} as BuildingTexts;
		const texts = {} as BuildingTexts;
		let tooLong: BuildingField | null = null;
		for (const field of BUILDING_FIELDS) {
			typed[field] = String(data.get(field) ?? '');
			const text = cleanText(typed[field], LIMITS.buildingText);
			if (text === null) tooLong ??= field;
			else texts[field] = text;
		}
		if (tooLong) return fail(400, { error: 'tooLong' as const, field: tooLong, typed });
		const refuse = (status: 403 | 429, error: 'notAllowed' | 'tooFast') =>
			fail(status, { error, field: null, typed });
		if (!buildingEditsPerUser.take(scope.userId)) return refuse(429, 'tooFast');
		try {
			await saveBuildingInfo(getDb(), scope, texts);
		} catch (cause) {
			// A member, or no longer an admin: the policies on `building_info` decide.
			if (hasSqlState(cause, '42501')) return refuse(403, 'notAllowed');
			throw cause;
		}
		redirect(303, `/gebouw${langQuery(url)}`);
	}
};
