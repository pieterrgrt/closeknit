// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import {
	claimUrgentMail,
	createPost,
	getDisplayName,
	hasSqlState,
	listPosts,
	listSubgroups,
	markSeen,
	reactionsFor,
	type Post
} from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { LIMITS, cleanLine, cleanSearch, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { mailUrgent } from '#lib/server/mail.js';
import { takeReaction } from '#lib/server/react.js';
import { urgentPerGroup, urgentPerUser, writesPerUser } from '#lib/server/rate-limit.js';
import { groupUrl, siteRoot } from '#lib/server/site.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope } = requireGroup(locals);
	const floors = (await listSubgroups(getDb(), scope)).map(({ id, name }) => ({ id, name }));
	// A floor that is gone shows the whole board.
	const floor = floors.find((f) => f.id === url.searchParams.get('floor'))?.id ?? null;
	const before = parseId(url.searchParams.get('before'));
	const q = cleanSearch(url.searchParams.get('q'));
	// Opening the board is what makes its messages seen; what came after the visit before is new.
	const [board, since] = await Promise.all([
		listPosts(getDb(), scope, { subgroupId: floor, before, q: q || null }),
		markSeen(getDb(), scope, 'board')
	]);
	const reactions = await reactionsFor(getDb(), scope, 'post', [
		...board.pinned.map((post) => post.id),
		...board.posts.map((post) => post.id)
	]);
	const dated = (post: Post) => ({
		...post,
		reactions: reactions.get(post.id)!,
		when: formatMoment(post.createdAt, locals.lang),
		edited: post.editedAt ? formatMoment(post.editedAt, locals.lang) : null
	});
	return {
		floors,
		floor,
		q,
		firstPage: before === null,
		before,
		since,
		pinned: board.pinned.map(dated),
		posts: board.posts.map(dated),
		next: board.next
	};
};

export const actions: Actions = {
	react: async ({ request, locals }) => {
		const { scope } = requireGroup(locals);
		return takeReaction(scope, await request.formData(), 'post');
	},
	post: async ({ request, locals, url }) => {
		const { scope, group } = requireGroup(locals);
		const data = await request.formData();
		const title = cleanLine(data.get('title'), LIMITS.postTitle);
		const body = cleanText(data.get('body'), LIMITS.postBody);
		const subgroupId = parseId(data.get('floor'));
		const urgent = data.get('urgent') === 'on';
		// Back into the form, so nothing typed is lost.
		const typed = {
			title: String(data.get('title') ?? ''),
			body: String(data.get('body') ?? ''),
			floor: subgroupId ?? '',
			urgent
		};
		if (title === null) return fail(400, { error: 'title' as const, typed });
		if (body === null) return fail(400, { error: 'body' as const, typed });
		if (!writesPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		if (urgent && !(urgentPerUser.take(scope.userId) && urgentPerGroup.take(scope.groupId))) {
			return fail(429, { error: 'tooUrgent' as const, typed });
		}
		let id: string;
		try {
			id = await createPost(getDb(), scope, { title, body, subgroupId, urgent });
		} catch (cause) {
			// The floor was removed in the meantime.
			if (hasSqlState(cause, '23503')) return fail(400, { error: 'notAllowed' as const, typed });
			throw cause;
		}
		if (urgent) {
			const to = await claimUrgentMail(getDb(), scope, id);
			// Not awaited: the message is on the board, and a large group takes a while.
			void mailUrgent(to, {
				group: group.name,
				author: await getDisplayName(getDb(), scope.userId),
				title,
				link: groupUrl(siteRoot(url, ORIGIN), group.slug, `/prikbord/${id}`)
			});
		}
		redirect(303, `/prikbord${langQuery(url)}`);
	}
};
