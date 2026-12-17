// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	createComment,
	createReport,
	deleteComment,
	deletePost,
	getPost,
	hasSqlState,
	setPinned,
	type ReportReason
} from '@closeknit/db';
import { LIMITS, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import { reportText } from '#lib/i18n/reports.js';
import { writesPerUser } from '#lib/server/rate-limit.js';
import type { Actions, PageServerLoad } from './$types';

function postId(params: { id: string }): string {
	return parseId(params.id) ?? error(404);
}

export const load: PageServerLoad = async ({ params, locals, url }) => {
	const { scope, isAdmin } = requireGroup(locals, url);
	const found = await getPost(getDb(), scope, postId(params));
	if (!found) error(404);
	// What the policies allow, so no button leads nowhere.
	const shown = <T extends { createdAt: Date; mine: boolean }>(row: T) => ({
		...row,
		when: formatMoment(row.createdAt, locals.lang),
		removable: row.mine || isAdmin
	});
	return { post: shown(found.post), comments: found.comments.map(shown) };
};

// Who may pin and delete is checked in the database: the policies on `posts` and `comments`.
export const actions: Actions = {
	comment: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals, url);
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
		const { scope } = requireGroup(locals, url);
		const id = postId(params);
		const pinned = (await request.formData()).get('pinned') === 'true';
		if (!(await setPinned(getDb(), scope, id, pinned))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	removeComment: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals, url);
		const id = postId(params);
		const commentId = parseId((await request.formData()).get('id'));
		if (!commentId || !(await deleteComment(getDb(), scope, id, commentId))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/prikbord/${id}${langQuery(url)}`);
	},
	report: async ({ request, params, locals, url }) => {
		const { scope } = requireGroup(locals, url);
		const id = postId(params);
		const form = await request.formData();
		const raw = form.get('comment');
		const commentId = raw ? parseId(raw) : null;
		if (raw && !commentId) error(404);
		const target = commentId ?? 'post';
		const reason = String(form.get('reason') ?? '');
		if (!Object.hasOwn(reportText.nl.reasons, reason)) {
			return fail(400, { reportError: 'reason' as const, target });
		}
		const explanation = cleanText(form.get('explanation'), LIMITS.reportExplanation);
		if (explanation === null) return fail(400, { reportError: 'explanation' as const, target });
		if (!writesPerUser.take(scope.userId)) {
			return fail(429, { reportError: 'tooFast' as const, target });
		}
		try {
			await createReport(
				getDb(),
				scope,
				{ postId: id, commentId },
				reason as ReportReason,
				explanation
			);
		} catch (cause) {
			// Deleted in the meantime, or one's own.
			if (hasSqlState(cause, 'P0002')) error(404);
			if (hasSqlState(cause, '22023')) return fail(400, { reportError: 'own' as const, target });
			throw cause;
		}
		return { reported: target };
	},
	remove: async ({ params, locals, url }) => {
		const { scope } = requireGroup(locals, url);
		if (!(await deletePost(getDb(), scope, postId(params)))) {
			return fail(400, { error: 'notAllowed' as const });
		}
		redirect(303, `/prikbord${langQuery(url)}`);
	}
};
