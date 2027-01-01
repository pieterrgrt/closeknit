// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Notices from the form that works without an account, and what Pantoffel itself decides
 * (DSA art. 16 and 17). The app role cannot read `notices` or `operators`; everything goes
 * through functions that check in the database who is asking.
 */

import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { callInContext, withContext } from './context.ts';
import type { Decision, ReportKind, ReportReason } from './reports.ts';

export const NOTICE_REASONS = ['illegal', 'harassment', 'privacy', 'child_abuse', 'other'] as const;
export type NoticeReason = (typeof NOTICE_REASONS)[number];
/** What a notice can be about, when its address is one of ours. */
export type NoticeKind = 'post' | 'event' | 'item';

/** The language the notifier used, for the e-mail with the decision; as in the check on `notices`. */
export type NoticeLang = 'nl' | 'en' | 'de' | 'fr' | 'es' | 'it';

export interface NewNotice {
	/** Where it is, as the notifier wrote it. */
	location: string;
	reason: NoticeReason;
	explanation: string;
	/** Name and address may only be missing for `child_abuse`. */
	name: string | null;
	email: string | null;
	lang: NoticeLang;
	/** What `location` points at, if it is an address in a group. */
	subject: { slug: string; kind: NoticeKind | null; id: string | null } | null;
}

export interface OpenNotice {
	id: string;
	location: string;
	reason: NoticeReason;
	explanation: string;
	name: string | null;
	email: string | null;
	createdAt: Date;
	groupName: string | null;
	kind: NoticeKind | null;
	/** The text it is about; null if that was not found or is gone. */
	text: string | null;
}

/** A report inside a group that nobody there decided on in time. */
export interface OverdueReport {
	id: string;
	groupName: string;
	kind: ReportKind;
	reason: ReportReason;
	explanation: string;
	createdAt: Date;
	text: string | null;
}

/** Takes a notice from anyone and returns its number. Does not say whether the subject exists. */
export async function submitNotice(db: Db, notice: NewNotice): Promise<string> {
	const { location, reason, explanation, name, email, lang, subject } = notice;
	const rows = await db.execute<{ id: string }>(
		sql`select app.submit_notice(${location}, ${reason}, ${explanation}, ${name}, ${email}, ${lang},
			${subject?.slug ?? null}, ${subject?.kind ?? null}, ${subject?.id ?? null}::uuid) as id`
	);
	return rows[0]!.id;
}

/** Whether this person handles notices for this server. */
export async function isOperator(db: Db, userId: string): Promise<boolean> {
	return callInContext(db, { userId }, sql`app.is_operator()`);
}

/** Notices that wait for a decision, oldest first; empty for who is not an operator. */
export async function listOpenNotices(db: Db, userId: string): Promise<OpenNotice[]> {
	return withContext(db, { userId }, async (tx) => {
		const rows = await tx.execute<{
			id: string;
			location: string;
			reason: NoticeReason;
			explanation: string;
			notifier_name: string | null;
			notifier_email: string | null;
			created_at: string | Date;
			group_name: string | null;
			subject_kind: NoticeKind | null;
			body: string | null;
		}>(sql`select * from app.operator_notices()`);
		return rows.map((r) => ({
			id: r.id,
			location: r.location,
			reason: r.reason,
			explanation: r.explanation,
			name: r.notifier_name,
			email: r.notifier_email,
			createdAt: new Date(r.created_at),
			groupName: r.group_name,
			kind: r.subject_kind,
			text: r.body
		}));
	});
}

/** Reports that are open for seven days or more, in every group; empty for who is not an operator. */
export async function listOverdueReports(db: Db, userId: string): Promise<OverdueReport[]> {
	return withContext(db, { userId }, async (tx) => {
		const rows = await tx.execute<{
			id: string;
			group_name: string;
			subject_kind: ReportKind;
			reason: ReportReason;
			explanation: string;
			created_at: string | Date;
			body: string | null;
		}>(sql`select * from app.operator_reports()`);
		return rows.map((r) => ({
			id: r.id,
			groupName: r.group_name,
			kind: r.subject_kind,
			reason: r.reason,
			explanation: r.explanation,
			createdAt: new Date(r.created_at),
			text: r.body
		}));
	});
}

/**
 * Decides on a notice; 'removed' deletes what it is about, if that is known. Null if there
 * is no such open notice or no right to decide; otherwise whom to tell, if an address was given,
 * and whether something was deleted.
 */
export async function decideNotice(
	db: Db,
	userId: string,
	noticeId: string,
	decision: Decision,
	reason: string
): Promise<{ email: string | null; lang: NoticeLang; deleted: boolean } | null> {
	return withContext(db, { userId }, async (tx) => {
		const rows = await tx.execute<{ email: string | null; locale: NoticeLang; deleted: boolean }>(
			sql`select * from app.operator_decide_notice(${noticeId}::uuid, ${decision}, ${reason})`
		);
		return rows[0]
			? { email: rows[0].email, lang: rows[0].locale, deleted: rows[0].deleted }
			: null;
	});
}

/** Decides on an overdue report. False if there is none, or no right to decide. */
export async function decideOverdueReport(
	db: Db,
	userId: string,
	reportId: string,
	decision: Decision,
	reason: string
): Promise<boolean> {
	return callInContext(
		db,
		{ userId },
		sql`app.operator_decide_report(${reportId}::uuid, ${decision}, ${reason})`
	);
}

/** How many reports became overdue since the last call; each counts once. */
export async function claimOverdueReports(db: Db): Promise<number> {
	const rows = await db.execute<{ count: number }>(
		sql`select app.claim_overdue_reports() as count`
	);
	return rows[0]!.count;
}
