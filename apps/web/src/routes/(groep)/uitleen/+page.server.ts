// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	createItem,
	hasSqlState,
	listItems,
	listMyLoans,
	type ItemKind,
	type ItemLoan
} from '@closeknit/db';
import { LIMITS, cleanLine, cleanSearch, cleanText } from '#lib/group-input.js';
import { formatDay } from '#lib/i18n/groups.js';
import { returnState } from '#lib/item-return.js';
import { toLocalDate } from '#lib/local-time.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { itemsPerUser } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

const parseKind = (value: unknown): ItemKind | null =>
	value === 'lend' || value === 'give' ? value : null;

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope } = requireGroup(locals);
	const kind = parseKind(url.searchParams.get('kind'));
	const mine = url.searchParams.get('kind') === 'mine';
	const q = cleanSearch(url.searchParams.get('q'));
	const today = toLocalDate(new Date());
	const [items, loans] = await Promise.all([
		listItems(getDb(), scope, { kind, mine, q: q || null }),
		listMyLoans(getDb(), scope)
	]);
	const shown = (loan: ItemLoan) => ({
		...loan,
		returnWhen: loan.returnBy
			? formatDay(new Date(`${loan.returnBy}T12:00:00Z`), locals.lang)
			: null,
		returnState: loan.returnBy ? returnState(loan.returnBy, today) : null
	});
	return {
		kind,
		mine,
		q,
		items,
		loans: { borrowed: loans.borrowed.map(shown), lent: loans.lent.map(shown) }
	};
};

export const actions: Actions = {
	add: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const data = await request.formData();
		const kind = parseKind(data.get('kind'));
		const typed = {
			title: String(data.get('title') ?? ''),
			description: String(data.get('description') ?? ''),
			kind
		};
		const title = cleanLine(typed.title, LIMITS.itemTitle);
		if (title === null) return fail(400, { error: 'title' as const, typed });
		const description = cleanText(typed.description, LIMITS.itemDescription);
		if (description === null) return fail(400, { error: 'description' as const, typed });
		if (!kind) return fail(400, { error: 'kind' as const, typed });
		if (!itemsPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		let id: string;
		try {
			id = await createItem(getDb(), scope, { kind, title, description });
		} catch (cause) {
			// Out of the group in the meantime.
			if (hasSqlState(cause, '42501')) return fail(403, { error: 'notAllowed' as const, typed });
			throw cause;
		}
		redirect(303, `/uitleen/${id}${langQuery(url)}`);
	}
};
