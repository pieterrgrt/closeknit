// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	closePoll,
	createPoll,
	deletePoll,
	hasSqlState,
	listPolls,
	listSubgroups,
	vote,
	type Poll
} from '@closeknit/db';
import { LIMITS, cleanLine, parseId, parseOptions } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { parseLocalInput } from '#lib/local-time.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { pollsPerUser, votesPerUser } from '#lib/server/rate-limit.js';
import { takeRemoval } from '#lib/server/remove.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope, isAdmin } = requireGroup(locals);
	// Only the floors this person is on: nobody sees the polls of another.
	const floors = (await listSubgroups(getDb(), scope))
		.filter((f) => f.mine)
		.map(({ id, name }) => ({ id, name }));
	const floor = floors.find((f) => f.id === url.searchParams.get('floor'))?.id ?? null;
	const before = parseId(url.searchParams.get('before'));
	const { open, closed, next } = await listPolls(getDb(), scope, { subgroupId: floor, before });
	const dated = (poll: Poll) => ({
		...poll,
		when: formatMoment(poll.createdAt, locals.lang),
		closes: poll.closesAt && formatMoment(poll.closesAt, locals.lang),
		manageable: poll.mine || isAdmin
	});
	return {
		floors,
		floor,
		firstPage: before === null,
		open: open.map(dated),
		closed: closed.map(dated),
		next
	};
};

/** The poll a form is about; its errors are shown there. */
async function pollForm(request: Request) {
	const data = await request.formData();
	return { data, poll: parseId(data.get('poll')) };
}

// Who may do what is checked in the database: the functions in migration 0012.
export const actions: Actions = {
	add: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const data = await request.formData();
		const typed = {
			question: String(data.get('question') ?? ''),
			options: String(data.get('options') ?? ''),
			multiple: data.get('multiple') === 'on',
			closes: String(data.get('closes') ?? ''),
			floor: parseId(data.get('floor')) ?? ''
		};
		const question = cleanLine(typed.question, LIMITS.pollQuestion);
		if (question === null) return fail(400, { error: 'question' as const, typed });
		const options = parseOptions(typed.options);
		if (!options) return fail(400, { error: 'options' as const, typed });
		const closesAt = typed.closes ? parseLocalInput(typed.closes) : null;
		if (typed.closes && !closesAt) return fail(400, { error: 'closes' as const, typed });
		if (!pollsPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		try {
			await createPoll(getDb(), scope, {
				question,
				options,
				multiple: typed.multiple,
				closesAt,
				subgroupId: typed.floor || null
			});
		} catch (cause) {
			if (hasSqlState(cause, '22023')) return fail(400, { error: 'closes' as const, typed });
			// Moved to another floor in the meantime.
			if (hasSqlState(cause, '42501')) return fail(403, { error: 'notAllowed' as const, typed });
			throw cause;
		}
		redirect(303, `/peilingen${langQuery(url)}`);
	},
	vote: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const { data, poll } = await pollForm(request);
		const options = data.getAll('option').map(parseId);
		if (!poll || options.includes(null)) return fail(400, { error: 'notAllowed' as const, poll });
		if (!options.length) return fail(400, { error: 'choice' as const, poll });
		if (!votesPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, poll });
		if (!(await vote(getDb(), scope, poll, options as string[]))) {
			return fail(400, { error: 'notAllowed' as const, poll });
		}
		redirect(303, `/peilingen${langQuery(url)}#poll-${poll}`);
	},
	close: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals);
		const { poll } = await pollForm(request);
		if (!poll || !(await closePoll(getDb(), scope, poll))) {
			return fail(400, { error: 'notAllowed' as const, poll });
		}
		redirect(303, `/peilingen${langQuery(url)}#poll-${poll}`);
	},
	remove: async ({ request, locals, url }) => {
		const group = requireGroup(locals);
		const data = await request.formData();
		// One's own comes with `poll`, that of someone else with reasons and `id`.
		const poll = parseId(data.get('poll') ?? data.get('id'));
		const refused = await takeRemoval(group, data, 'poll', poll, (own) =>
			deletePoll(getDb(), group.scope, own)
		);
		if (refused) return fail(refused.status, { ...refused.data, poll });
		redirect(303, `/peilingen${langQuery(url)}`);
	}
};
