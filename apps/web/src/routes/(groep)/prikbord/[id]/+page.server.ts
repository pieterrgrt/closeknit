// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	createComment,
	deleteComment,
	deletePost,
	getPost,
	hasSqlState,
	reactionsFor,
	setPinned,
	updateComment,
	updatePost
} from '@closeknit/db';
import { LIMITS, cleanLine, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { writesPerUser } from '#lib/server/rate-limit.js';
import { takeReaction } from '#lib/server/react.js';
import { takeRemoval } from '#lib/server/remove.js';
import { takeReport } from '#lib/server/report.js';
import type { Actions, PageServerLoad } from './$types';

function postId(params: { id: string }): string {
	return parseId(params.id) ?? error(404);
}

export const load: PageServerLoad = async ({ params, locals }) => {
	const { scope, isAdmin } = requireGroup(locals);
	const found = await getPost(getDb(), scope, postId(params));
	if (!found) error(404);
	// What the policies allow, so no button leads nowhere.
	const shown = <T extends { createdAt: Date; mine: boolean; editedAt: Date | null }>(row: T) => ({
		...row,
		when: formatMoment(row.createdAt, locals.lang),
		edited: row.editedAt ? formatMoment(row.editedAt, locals.lang) : null,
		removable: row.mine || isAdmin
	});
	const reactions = await reactionsFor(getDb(), scope, 'post', [found.post.id]);
	return {
		post: { ...shown(found.post), reactions: reactions.get(found.post.id)! },
		comments: found.comments.map(shown)
	};
};

// Who may pin and delete is checked in the database: the policies on `posts` and
// `comments`, and `app.remove_with_reason()`.
export const actions: Actions = {
	react: async ({ request, params, locals }) => {
		const { scope } = requireGroup(locals);
		postId(params);
		return takeReaction(scope, await request.formData(), 'post');
	},
	comment: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = postId(params);
		const typed = String((await request.formData()).get('body') ?? '');
		const body = cleanText(typed, LIMITS.comment);
		if (!body) return fail(400, { error: 'comment' as const, typed });
		if (!writesPerUser.take(scope.userId)) return fail(429, { error: 'tooFast' as const, typed });
		try {
			await createComment(getDb(), scope, id, body);
		} catch (cause) {
			// The message was deleted in the meantime.
			if (hasSqlState(cause, '23503')) error(404);
			throw cause;
		}
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	pin: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = postId(params);
		const pinned = (await request.formData()).get('pinned') === 'true';
		if (!(await setPinned(getDb(), scope, id, pinned))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	removeComment: async ({ request, params, locals, url }) => {
		const group = requireGroup(locals);
		const id = postId(params);
		const form = await request.formData();
		const refused = await takeRemoval(group, form, 'comment', parseId(form.get('id')), (own) =>
			deleteComment(getDb(), group.scope, id, own)
		);
		if (refused) return refused;
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	report: async (event) => {
		const id = postId(event.params);
		return takeReport(event, (commentId) => ({ postId: id, commentId }));
	},
	edit: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = postId(params);
		const data = await request.formData();
		const typed = {
			title: String(data.get('title') ?? ''),
			body: String(data.get('body') ?? '')
		};
		const title = cleanLine(typed.title, LIMITS.postTitle);
		if (title === null) return fail(400, { editError: 'title' as const, editTyped: typed });
		const body = cleanText(typed.body, LIMITS.postBody);
		if (body === null) return fail(400, { editError: 'body' as const, editTyped: typed });
		if (!writesPerUser.take(scope.userId)) {
			return fail(429, { editError: 'tooFast' as const, editTyped: typed });
		}
		if (!(await updatePost(getDb(), scope, id, { title, body }))) {
			return fail(400, { editError: 'notAllowed' as const, editTyped: typed });
		}
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	editComment: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals);
		const id = postId(params);
		const data = await request.formData();
		const commentId = parseId(data.get('id'));
		const typed = String(data.get('body') ?? '');
		const target = commentId ?? '';
		if (!commentId) {
			return fail(400, {
				editCommentError: 'notAllowed' as const,
				editCommentTyped: typed,
				target
			});
		}
		const body = cleanText(typed, LIMITS.comment);
		if (!body) {
			return fail(400, { editCommentError: 'comment' as const, editCommentTyped: typed, target });
		}
		if (!writesPerUser.take(scope.userId)) {
			return fail(429, { editCommentError: 'tooFast' as const, editCommentTyped: typed, target });
		}
		if (!(await updateComment(getDb(), scope, commentId, body))) {
			return fail(400, {
				editCommentError: 'notAllowed' as const,
				editCommentTyped: typed,
				target
			});
		}
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	remove: async ({ request, params, locals, url }) => {
		const group = requireGroup(locals);
		const form = await request.formData();
		const refused = await takeRemoval(group, form, 'post', postId(params), (own) =>
			deletePost(getDb(), group.scope, own)
		);
		if (refused) return refused;
		redirect(303, `/prikbord${langQuery(url)}`);
	}
};
