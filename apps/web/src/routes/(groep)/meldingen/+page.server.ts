// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail, redirect } from '@sveltejs/kit';
import { decideReport, listMyRemovals, listMyReports, listOpenReports } from '@closeknit/db';
import { LIMITS, cleanText, parseId } from '#lib/group-input.js';
import { formatMoment } from '#lib/i18n/groups.js';
import { getDb } from '#lib/server/db.js';
import { langQuery, requireGroup } from '#lib/server/group.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ locals, url }) => {
	const { scope, isAdmin } = requireGroup(locals, url);
	const db = getDb();
	const when = (date: Date) => formatMoment(date, locals.lang);
	const [open, mine, removals] = await Promise.all([
		isAdmin ? listOpenReports(db, scope) : [],
		listMyReports(db, scope),
		listMyRemovals(db, scope)
	]);
	return {
		open: open.map((r) => ({
			...r,
			reportedWhen: when(r.createdAt),
			writtenWhen: when(r.subjectCreatedAt)
		})),
		mine: mine.map((r) => ({
			...r,
			reportedWhen: when(r.createdAt),
			decidedWhen: r.decidedAt && when(r.decidedAt)
		})),
		removals: removals.map((r) => ({
			...r,
			writtenWhen: when(r.subjectCreatedAt),
			decidedWhen: when(r.decidedAt)
		}))
	};
};

// Who may decide is checked in the database: `app.decide_report()`.
export const actions: Actions = {
	decide: async ({ request, locals, url }) => {
		const { scope } = requireGroup(locals, url);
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
		if (!(await decideReport(getDb(), scope, id, decision, reason))) {
			return fail(400, { error: 'notAllowed' as const, id, typed });
		}
		redirect(303, `/meldingen${langQuery(url)}`);
	}
};
