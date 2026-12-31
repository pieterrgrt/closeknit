// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	deleteItem,
	getItem,
	hasSqlState,
	requestItem,
	setItemStatus,
	updateItem,
	withdrawRequest,
	type ItemStatus
} from '@closeknit/db';
import { LIMITS, cleanLine, cleanText, parseId } from '#lib/group-input.js';
import { formatDay, formatMoment } from '#lib/i18n/groups.js';
import { itemText } from '#lib/i18n/items.js';
import { returnState } from '#lib/item-return.js';
import { parseLocalDate, toLocalDate } from '#lib/local-time.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { requestsPerUser, writesPerUser } from '#lib/server/rate-limit.js';
import { takeRemoval } from '#lib/server/remove.js';
import type { Actions, PageServerLoad } from './$types';

function itemId(params: { id: string }): string {
	return parseId(params.id) ?? error(404);
}

export const load: PageServerLoad = async ({ params, locals }) => {
	const { scope, isAdmin } = requireGroup(locals);
	const found = await getItem(getDb(), scope, itemId(params));
	if (!found) error(404);
	const dated = <T extends { createdAt: Date }>(row: T) => ({
		...row,
		when: formatMoment(row.createdAt, locals.lang)
	});
	const today = toLocalDate(new Date());
	return {
		item: {
			...dated(found.item),
			edited: found.item.editedAt ? formatMoment(found.item.editedAt, locals.lang) : null,
			returnWhen: found.item.returnBy
				? formatDay(new Date(`${found.item.returnBy}T12:00:00Z`), locals.lang)
				: null,
			returnState: found.item.returnBy ? returnState(found.item.returnBy, today) : null,
			removable: found.item.mine || isAdmin
		},
		requests: found.requests.map(dated)
	};
};

// Who may do what is checked in the database: the functions in migration 0012.
export const actions: Actions = {
	status: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = itemId(params);
		const data = await request.formData();
		const status = String(data.get('status') ?? '');
		const typedReturn = String(data.get('return_by') ?? '').trim();
		const returnBy = typedReturn ? parseLocalDate(typedReturn) : null;
		if (typedReturn && !returnBy) return fail(400, { error: 'returnBy' as const });
		if (!Object.hasOwn(itemText.nl.statuses, status)) {
			return fail(400, { error: 'notAllowed' as const });
		}
		let saved: boolean;
		try {
			saved = await setItemStatus(getDb(), scope, id, status as ItemStatus, returnBy);
		} catch (cause) {
			if (hasSqlState(cause, '22023')) return fail(400, { error: 'returnBy' as const });
			throw cause;
		}
		if (!saved) return fail(400, { error: 'notAllowed' as const });
		redirect(303, `/uitleen/${id}${langQuery(url)}`);
	},
	edit: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = itemId(params);
		const data = await request.formData();
		const typed = {
			title: String(data.get('title') ?? ''),
			description: String(data.get('description') ?? '')
		};
		const title = cleanLine(typed.title, LIMITS.itemTitle);
		if (title === null) return fail(400, { editError: 'title' as const, editTyped: typed });
		const description = cleanText(typed.description, LIMITS.itemDescription);
		if (description === null) {
			return fail(400, { editError: 'description' as const, editTyped: typed });
		}
		if (!writesPerUser.take(scope.userId)) {
			return fail(429, { editError: 'tooFast' as const, editTyped: typed });
		}
		if (!(await updateItem(getDb(), scope, id, { title, description }))) {
			return fail(400, { editError: 'notAllowed' as const, editTyped: typed });
		}
		redirect(303, `/uitleen/${id}${langQuery(url)}`);
	},
	ask: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = itemId(params);
		const typed = String((await request.formData()).get('message') ?? '');
		const message = cleanText(typed, LIMITS.itemMessage);
		if (message === null) return fail(400, { error: 'message' as const, typed });
		if (!requestsPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		if (!(await requestItem(getDb(), scope, id, message))) {
			return fail(400, { error: 'notAllowed' as const, typed });
		}
		redirect(303, `/uitleen/${id}${langQuery(url)}`);
	},
	withdraw: async ({ params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = itemId(params);
		await withdrawRequest(getDb(), scope, id);
		redirect(303, `/uitleen/${id}${langQuery(url)}`);
	},
	remove: async ({ request, params, locals, url }) => {
		const group = requireGroup(locals);
		const refused = await takeRemoval(
			group,
			await request.formData(),
			'item',
			itemId(params),
			(own) => deleteItem(getDb(), group.scope, own)
		);
		if (refused) return refused;
		redirect(303, `/uitleen${langQuery(url)}`);
	}
};
