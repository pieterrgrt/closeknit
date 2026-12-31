// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	deleteMessage,
	hasSqlState,
	listMessages,
	listSubgroups,
	markSeen,
	reactionsFor,
	searchMessages,
	sendMessage,
	updateMessage,
	type Subgroup
} from '@closeknit/db';
import { LIMITS, cleanSearch, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { takeReaction } from '#lib/server/react.js';
import { chatPerUser, writesPerUser } from '#lib/server/rate-limit.js';
import { takeRemoval } from '#lib/server/remove.js';
import { takeReport } from '#lib/server/report.js';
import type { Actions, PageServerLoad } from './$types';

type Floor = Subgroup & { mine: boolean };

/**
 * The chat this address is for: `groep` for the whole group, or a floor you are
 * on. Any other floor is a 404, like one that does not exist.
 */
function channel(
	floors: Floor[],
	kanaal: string
): { subgroupId: string | null; name: string | null } {
	if (kanaal === 'groep') return { subgroupId: null, name: null };
	const id = parseId(kanaal) ?? error(404);
	const floor = floors.find((f) => f.id === id && f.mine);
	return floor ? { subgroupId: floor.id, name: floor.name } : error(404);
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const { scope, isAdmin } = requireGroup(locals);
	const floors = await listSubgroups(getDb(), scope);
	const { subgroupId, name } = channel(floors, params.kanaal);
	const before = parseId(url.searchParams.get('before'));
	const q = cleanSearch(url.searchParams.get('q'));
	// Opening a chat makes the messages seen; what came after the visit before is new.
	const seen = markSeen(getDb(), scope, 'chat');
	if (q) {
		const [found, since] = await Promise.all([searchMessages(getDb(), scope, q, before), seen]);
		const floorNames = new Map(floors.map((f) => [f.id, f.name]));
		return {
			since,
			kanaal: params.kanaal,
			floorName: name,
			firstPage: before === null,
			before,
			next: found.next,
			q,
			messages: [],
			results: found.messages.map((m) => ({
				...m,
				when: formatMoment(m.createdAt, locals.lang),
				kanaal: m.subgroupId ?? 'groep',
				channel: m.subgroupId ? (floorNames.get(m.subgroupId) ?? null) : null
			}))
		};
	}
	const [chat, since] = await Promise.all([listMessages(getDb(), scope, subgroupId, before), seen]);
	const reactions = await reactionsFor(
		getDb(),
		scope,
		'message',
		chat.messages.map((m) => m.id)
	);
	return {
		since,
		kanaal: params.kanaal,
		floorName: name,
		firstPage: before === null,
		before,
		next: chat.next,
		q,
		messages: chat.messages.map((m) => ({
			...m,
			reactions: reactions.get(m.id)!,
			when: formatMoment(m.createdAt, locals.lang),
			edited: m.editedAt ? formatMoment(m.editedAt, locals.lang) : null,
			// What the policy allows, so no button leads nowhere.
			removable: m.mine || isAdmin
		})),
		results: []
	};
};

// Who may write and delete is checked in the database: the policies on `messages`
// and `app.remove_with_reason()`.
export const actions: Actions = {
	react: async ({ request, params, locals }) => {
		const { scope } = requireGroup(locals);
		channel(await listSubgroups(getDb(), scope), params.kanaal);
		return takeReaction(scope, await request.formData(), 'message');
	},
	send: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const { subgroupId } = channel(await listSubgroups(getDb(), scope), params.kanaal);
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
		channel(await listSubgroups(getDb(), scope), params.kanaal);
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
		// Back to the page the message is on, and to the message itself.
		const back = new URLSearchParams(langQuery(url));
		const before = parseId(url.searchParams.get('before'));
		if (before) back.set('before', before);
		const search = back.size ? `?${back}` : '';
		redirect(303, `/chat/${params.kanaal}${search}#message-${messageId}`);
	},
	report: async (event) => {
		const { scope } = requireGroup(event.locals);
		channel(await listSubgroups(getDb(), scope), event.params.kanaal);
		return takeReport(event, (id) => (id ? { messageId: id } : error(404)));
	},
	remove: async ({ request, params, locals, url }) => {
		const group = requireGroup(locals);
		const { subgroupId } = channel(await listSubgroups(getDb(), group.scope), params.kanaal);
		const form = await request.formData();
		const refused = await takeRemoval(group, form, 'message', parseId(form.get('id')), (own) =>
			deleteMessage(getDb(), group.scope, subgroupId, own)
		);
		if (refused) return refused;
		redirect(303, `/chat/${params.kanaal}${langQuery(url)}`);
	}
};
