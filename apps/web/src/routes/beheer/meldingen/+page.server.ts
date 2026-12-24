// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, redirect } from '@sveltejs/kit';
import {
	decideNotice,
	decideOverdueReport,
	isOperator,
	listOpenNotices,
	listOverdueReports,
	type Decision
} from '@closeknit/db';
import { LIMITS, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { CONTACT } from '#lib/i18n/legal.js';
import { noticeNumber } from '#lib/i18n/notices.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireUser } from '#lib/server/group.js';
import { mailDecision } from '#lib/server/mail.js';
import type { Actions, PageServerLoad } from './$types';

/** For anyone else than an operator this page does not exist. */
async function requireOperator(locals: App.Locals, url: URL): Promise<string> {
	const userId = requireUser(locals, url);
	if (!(await isOperator(getDb(), userId))) error(404);
	return userId;
}

export const load: PageServerLoad = async ({ locals, url }) => {
	const userId = await requireOperator(locals, url);
	const [notices, overdue] = await Promise.all([
		listOpenNotices(getDb(), userId),
		listOverdueReports(getDb(), userId)
	]);
	const query = langQuery(url);
	return {
		lang: locals.lang,
		actionQuery: query ? (`${query}&` as const) : ('?' as const),
		notices: notices.map((n) => ({
			...n,
			number: noticeNumber(n.id),
			when: formatMoment(n.createdAt, locals.lang)
		})),
		overdue: overdue.map((r) => ({ ...r, when: formatMoment(r.createdAt, locals.lang) }))
	};
};

export const actions: Actions = {
	decide: async ({ request, locals, url }) => {
		const userId = await requireOperator(locals, url);
		const form = await request.formData();
		const id = parseId(form.get('id'));
		const decision = form.get('decision');
		const typed = String(form.get('reason') ?? '');
		if (!id) return fail(400, { error: 'notAllowed' as const, id: '', typed });
		if (decision !== 'removed' && decision !== 'kept') {
			return fail(400, { error: 'decision' as const, id, typed });
		}
		const reason = cleanText(typed, LIMITS.decisionReason);
		if (!reason) return fail(400, { error: 'decisionReason' as const, id, typed });
		if (form.get('what') === 'report') {
			if (!(await decideOverdueReport(getDb(), userId, id, decision, reason))) {
				return fail(400, { error: 'notAllowed' as const, id, typed });
			}
		} else {
			const tell = await decideNotice(getDb(), userId, id, decision, reason);
			if (!tell) return fail(400, { error: 'notAllowed' as const, id, typed });
			if (tell.email) {
				const sent = await mailDecision(tell.email, tell.lang, {
					number: noticeNumber(id),
					decision: decision as Decision,
					deleted: tell.deleted,
					reason,
					contact: CONTACT
				});
				// The notice is off the list now, so say it here.
				if (!sent) return { notMailed: { number: noticeNumber(id), email: tell.email } };
			}
		}
		redirect(303, `/beheer/meldingen${langQuery(url)}`);
	}
};
