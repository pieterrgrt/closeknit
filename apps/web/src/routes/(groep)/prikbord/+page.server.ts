// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import { createPost, hasSqlState, listPosts, listSubgroups, type Post } from '@closeknit/db';
import { LIMITS, cleanLine, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { writesPerUser } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope } = requireGroup(locals, url);
	const floors = (await listSubgroups(getDb(), scope)).map(({ id, name }) => ({ id, name }));
	// A floor that is gone shows the whole board.
	const floor = floors.find((f) => f.id === url.searchParams.get('floor'))?.id ?? null;
	const before = parseId(url.searchParams.get('before'));
	const board = await listPosts(getDb(), scope, { subgroupId: floor, before });
	const dated = (post: Post) => ({ ...post, when: formatMoment(post.createdAt, locals.lang) });
	return {
		floors,
		floor,
		firstPage: before === null,
		pinned: board.pinned.map(dated),
		posts: board.posts.map(dated),
		next: board.next
	};
};

export const actions: Actions = {
	post: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals, url);
		const data = await request.formData();
		const title = cleanLine(data.get('title'), LIMITS.postTitle);
		const body = cleanText(data.get('body'), LIMITS.postBody);
		const subgroupId = parseId(data.get('floor'));
		// Back into the form, so nothing typed is lost.
		const typed = {
			title: String(data.get('title') ?? ''),
			body: String(data.get('body') ?? ''),
			floor: subgroupId ?? ''
		};
		if (title === null) return fail(400, { error: 'title' as const, typed });
		if (body === null) return fail(400, { error: 'body' as const, typed });
		if (!writesPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		try {
			await createPost(getDb(), scope, { title, body, subgroupId });
		} catch (cause) {
			// The floor was removed in the meantime.
			if (hasSqlState(cause, '23503')) return fail(400, { error: 'notAllowed' as const, typed });
			throw cause;
		}
		redirect(303, `/prikbord${langQuery(url)}`);
	}
};
