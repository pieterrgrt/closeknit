// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	deleteMessage,
	hasSqlState,
	listMessages,
	listSubgroups,
	markSeen,
	sendMessage,
	updateMessage,
	type GroupScope
} from '@closeknit/db';
import { LIMITS, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { chatPerUser, writesPerUser } from '#lib/server/rate-limit.js';
import { takeRemoval } from '#lib/server/remove.js';
import { takeReport } from '#lib/server/report.js';
import type { Actions, PageServerLoad } from './$types';

/**
 * The chat this address is for: `groep` for the whole group, or a floor you are
 * on. Any other floor is a 404, like one that does not exist.
 */
async function channel(
	scope: GroupScope,
	kanaal: string
): Promise<{ subgroupId: string | null; name: string | null }> {
	if (kanaal === 'groep') return { subgroupId: null, name: null };
	const id = parseId(kanaal) ?? error(404);
	const floor = (await listSubgroups(getDb(), scope)).find((f) => f.id === id && f.mine);
	return floor ? { subgroupId: floor.id, name: floor.name } : error(404);
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const { scope, isAdmin } = requireGroup(locals);
	const { subgroupId, name } = await channel(scope, params.kanaal);
	const before = parseId(url.searchParams.get('before'));
	// Opening a chat makes the messages seen; what came after the visit before is new.
	const [chat, since] = await Promise.all([
		listMessages(getDb(), scope, subgroupId, before),
		markSeen(getDb(), scope, 'chat')
	]);
	return {
		since,
		kanaal: params.kanaal,
		floorName: name,
		firstPage: before === null,
		before,
		next: chat.next,
		messages: chat.messages.map((m) => ({
			...m,
			when: formatMoment(m.createdAt, locals.lang),
			edited: m.editedAt ? formatMoment(m.editedAt, locals.lang) : null,
			// What the policy allows, so no button leads nowhere.
			removable: m.mine || isAdmin
		}))
	};
};

// Who may write and delete is checked in the database: the policies on `messages`
// and `app.remove_with_reason()`.
export const actions: Actions = {
	send: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const { subgroupId } = await channel(scope, params.kanaal);
		const typed = String((await request.formData()).get('body') ?? '');
		const body = cleanText(typed, LIMITS.chatMessage);
		if (!body) return fail(400, { error: 'message' as const, typed });
		if (!chatPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		try {
			await sendMessage(getDb(), scope, subgroupId, body);
		} catch (cause) {
			// Moved off the floor, or the floor was removed, in the meantime.
			if (hasSqlState(cause, '42501') || hasSqlState(cause, '23503')) {
				return fail(403, { error: 'notAllowed' as const, typed });
			}
			throw cause;
		}
		redirect(303, `/chat/${params.kanaal}${langQuery(url)}`);
	},
	edit: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		await channel(scope, params.kanaal);
		const data = await request.formData();
		const messageId = parseId(data.get('id'));
		const typed = String(data.get('body') ?? '');
		const target = messageId ?? '';
		if (!messageId) {
			return fail(400, { editError: 'notAllowed' as const, editTyped: typed, target });
		}
		const body = cleanText(typed, LIMITS.chatMessage);
		if (!body) return fail(400, { editError: 'message' as const, editTyped: typed, target });
		if (!writesPerUser.take(scope.userId)) {
			return fail(429, { editError: 'tooFast' as const, editTyped: typed, target });
		}
		if (!(await updateMessage(getDb(), scope, messageId, body))) {
			return fail(400, { editError: 'notAllowed' as const, editTyped: typed, target });
		}
		redirect(303, `/chat/${params.kanaal}${langQuery(url)}`);
	},
	report: async (event) => {
		const { scope } = requireGroup(event.locals);
		await channel(scope, event.params.kanaal);
		return takeReport(event, (id) => (id ? { messageId: id } : error(404)));
	},
	remove: async ({ request, params, locals, url }) => {
		const group = requireGroup(locals);
		const { subgroupId } = await channel(group.scope, params.kanaal);
		const form = await request.formData();
		const refused = await takeRemoval(group, form, 'message', parseId(form.get('id')), (own) =>
			deleteMessage(getDb(), group.scope, subgroupId, own)
		);
		if (refused) return refused;
		redirect(303, `/chat/${params.kanaal}${langQuery(url)}`);
	}
};
