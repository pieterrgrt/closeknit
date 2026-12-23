// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, fail, type RequestEvent } from '@sveltejs/kit';
import {
	claimReportMail,
	createMessageReport,
	createReport,
	hasSqlState,
	type ReportReason,
	type ReportSubject
} from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { LIMITS, cleanText, parseId } from '#lib/group-input.js';
import { reportText } from '#lib/i18n/reports.js';
import { getDb } from './db.js';
import { requireGroup } from './group.js';
import { mailReport } from './mail.js';
import { reportMailsPerGroup, writesPerUser } from './rate-limit.js';
import { groupUrl, siteRoot } from './site.js';

/**
 * Handles the form of ReportForm.svelte, and tells the owners and admins. What may
 * be reported by whom is checked in the database: `app.report()` and
 * `app.report_message()`.
 */
export async function takeReport(
	{ request, locals, url }: RequestEvent,
	/** What the form is about, given the id in it: a chat message, or something on the board. */
	subjectOf: (id: string | null) => ReportSubject | { messageId: string }
) {
	const { scope, group } = requireGroup(locals);
	const form = await request.formData();
	const raw = form.get('subject');
	const id = raw ? parseId(raw) : null;
	if (raw && !id) error(404);
	const target = id ?? 'post';
	const subject = subjectOf(id);
	const reason = String(form.get('reason') ?? '');
	if (!Object.hasOwn(reportText.nl.reasons, reason)) {
		return fail(400, { reportError: 'reason' as const, target });
	}
	const explanation = cleanText(form.get('explanation'), LIMITS.reportExplanation);
	if (explanation === null) return fail(400, { reportError: 'explanation' as const, target });
	if (!writesPerUser.take(scope.userId)) {
		return fail(429, { reportError: 'tooFast' as const, target });
	}
	let report: string;
	try {
		report =
			'messageId' in subject
				? await createMessageReport(
						getDb(),
						scope,
						subject.messageId,
						reason as ReportReason,
						explanation
					)
				: await createReport(getDb(), scope, subject, reason as ReportReason, explanation);
	} catch (cause) {
		// Deleted in the meantime, not theirs to read, or one's own.
		if (hasSqlState(cause, 'P0002')) error(404);
		if (hasSqlState(cause, '22023')) return fail(400, { reportError: 'own' as const, target });
		throw cause;
	}
	// Empty for a report that was mailed before, which then does not count for the limit.
	const to = await claimReportMail(getDb(), scope, report);
	if (to.length && reportMailsPerGroup.take(scope.groupId)) {
		// Not awaited: the report is in, whatever the mail server does.
		void mailReport(to, {
			group: group.name,
			link: groupUrl(siteRoot(url, ORIGIN), group.slug, '/meldingen')
		});
	}
	return { reported: target };
}
