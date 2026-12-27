// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Reporting a message or reply, and deciding on it (DSA art. 16 and 17).
 *
 * Members report through `app.report()` and `app.report_message()`, owners and
 * admins decide through `app.decide_report()`; the app role cannot write to `reports` itself. Who
 * reported something is never shown, not even to admins. Without a report they delete
 * through `app.remove_with_reason()`, which asks for reasons too.
 */

import { and, desc, eq, sql } from 'drizzle-orm';
import type { Db } from './client.ts';
import { withContext } from './context.ts';
import type { GroupScope } from './groups.ts';
import type { NoticeKind, NoticeReason } from './notices.ts';
import { comments, posts, reports } from './schema.ts';

export const REPORT_REASONS = ['illegal', 'harassment', 'privacy', 'spam', 'other'] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];
export type ReportStatus = 'open' | 'removed' | 'kept';
/** A message on the notice board, a reply to one, or a chat message. */
export type ReportKind = 'post' | 'comment' | 'message';
/** What an owner or admin can delete with reasons: a `ReportKind`, an activity, a poll or an item. */
export type RemovalKind = ReportKind | 'event' | 'poll' | 'item';
export type Decision = Exclude<ReportStatus, 'open'>;

/** What a report is about: a message, or a reply to one. */
export interface ReportSubject {
	postId: string;
	commentId: string | null;
}

/** A report as an owner or admin sees it. */
export interface OpenReport {
	id: string;
	kind: ReportKind;
	reason: ReportReason;
	explanation: string;
	createdAt: Date;
	/** The message, or the message a reply belongs to; null once it is deleted. */
	postId: string | null;
	postTitle: string | null;
	/** The text that was reported; null once it is deleted. */
	text: string | null;
	subjectCreatedAt: Date;
}

/** A report as the member who made it sees it. */
export interface MyReport {
	id: string;
	kind: ReportKind;
	reason: ReportReason;
	status: ReportStatus;
	decisionReason: string | null;
	createdAt: Date;
	decidedAt: Date | null;
	postId: string | null;
	postTitle: string | null;
}

/** Something of the signed-in member that was removed by someone else. */
export interface Removal {
	kind: RemovalKind | NoticeKind;
	subjectCreatedAt: Date;
	/** What it was reported as; null if an owner or admin removed it without a report. */
	reason: ReportReason | NoticeReason | null;
	decisionReason: string;
	decidedAt: Date;
	/** Decided by Closeknit, not by the group. */
	byOperator: boolean;
}

/**
 * Reports a message or reply. Throws P0002 if it is not (or no longer) in this
 * group, 22023 for one's own, 42501 for someone who is not an active member.
 */
export async function createReport(
	db: Db,
	scope: GroupScope,
	subject: ReportSubject,
	reason: ReportReason,
	explanation: string
): Promise<string> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ id: string }>(
			sql`select app.report(${subject.postId}::uuid, ${subject.commentId}::uuid, ${reason}, ${explanation}) as id`
		);
		return rows[0]!.id;
	});
}

/**
 * Reports a chat message. Throws P0002 if it is not in a chat this member can
 * read, 22023 for one's own, 42501 for someone who is not an active member.
 */
export async function createMessageReport(
	db: Db,
	scope: GroupScope,
	messageId: string,
	reason: ReportReason,
	explanation: string
): Promise<string> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ id: string }>(
			sql`select app.report_message(${messageId}::uuid, ${reason}, ${explanation}) as id`
		);
		return rows[0]!.id;
	});
}

/**
 * The addresses of the owners and admins a new report goes to, without that of the
 * reporter. Only for who made the report, and once per report.
 */
export async function claimReportMail(
	db: Db,
	scope: GroupScope,
	reportId: string
): Promise<string[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ email: string }>(
			sql`select email from app.claim_report_mail(${reportId}::uuid)`
		);
		return rows.map((r) => r.email);
	});
}

/** Open reports in the group, oldest first; empty for someone who is not an owner or admin. */
export async function listOpenReports(db: Db, scope: GroupScope): Promise<OpenReport[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({
				id: reports.id,
				kind: reports.subjectKind,
				reason: reports.reason,
				explanation: reports.explanation,
				createdAt: reports.createdAt,
				postId: posts.id,
				postTitle: posts.title,
				postBody: posts.body,
				commentBody: comments.body,
				subjectCreatedAt: reports.subjectCreatedAt
			})
			.from(reports)
			.leftJoin(posts, and(eq(posts.groupId, reports.groupId), eq(posts.id, reports.postId)))
			.leftJoin(comments, eq(comments.id, reports.commentId))
			.where(
				and(
					eq(reports.groupId, scope.groupId),
					eq(reports.status, 'open'),
					sql`app.member_role() in ('owner', 'admin')`
				)
			)
			.orderBy(reports.createdAt, reports.id);
		// Not read from `messages`: an admin sees no chat of a floor they are not on,
		// only what was reported in it.
		const chat = await tx.execute<{ report_id: string; body: string }>(
			sql`select report_id, body from app.reported_messages()`
		);
		const said = new Map(chat.map((m) => [m.report_id, m.body]));
		return rows.map(({ postBody, commentBody, ...r }) => ({
			...r,
			kind: r.kind as OpenReport['kind'],
			reason: r.reason as ReportReason,
			text:
				r.kind === 'message'
					? (said.get(r.id) ?? null)
					: r.kind === 'comment'
						? commentBody
						: r.postTitle === null
							? null
							: [r.postTitle, postBody].filter(Boolean).join('\n\n')
		}));
	});
}

/** The signed-in member's own reports in this group, newest first. */
export async function listMyReports(db: Db, scope: GroupScope): Promise<MyReport[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx
			.select({
				id: reports.id,
				kind: reports.subjectKind,
				reason: reports.reason,
				status: reports.status,
				decisionReason: reports.decisionReason,
				createdAt: reports.createdAt,
				decidedAt: reports.decidedAt,
				postId: posts.id,
				postTitle: posts.title
			})
			.from(reports)
			.leftJoin(posts, and(eq(posts.groupId, reports.groupId), eq(posts.id, reports.postId)))
			.where(and(eq(reports.groupId, scope.groupId), sql`app.reported_by_me(${reports.id})`))
			.orderBy(desc(reports.createdAt), desc(reports.id))
			.limit(50);
		return rows.map((r) => ({
			...r,
			kind: r.kind as MyReport['kind'],
			reason: r.reason as ReportReason,
			status: r.status as ReportStatus
		}));
	});
}

/** What of the signed-in member someone else removed, with or without a report; newest first. */
export async function listMyRemovals(db: Db, scope: GroupScope): Promise<Removal[]> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{
			subject_kind: Removal['kind'];
			subject_created_at: string | Date;
			reason: Removal['reason'];
			decision_reason: string;
			decided_at: string | Date;
			by_operator: boolean;
		}>(sql`select * from app.my_removals()
			union all
			select subject_kind, subject_created_at, null, reason, removed_at, false
				from app.my_direct_removals()
			order by decided_at desc`);
		return rows.map((r) => ({
			kind: r.subject_kind,
			subjectCreatedAt: new Date(r.subject_created_at),
			reason: r.reason,
			decisionReason: r.decision_reason,
			decidedAt: new Date(r.decided_at),
			byOperator: r.by_operator
		}));
	});
}

/**
 * As an owner or admin, deletes something someone else wrote or made, for good, and keeps the
 * reasons for the writer. Closes the open reports about it with the same reasons.
 * False if it is not there (any more), is one's own, or there is no right to.
 */
export async function removeWithReason(
	db: Db,
	scope: GroupScope,
	kind: RemovalKind,
	subjectId: string,
	reason: string
): Promise<boolean> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ ok: boolean }>(
			sql`select app.remove_with_reason(${kind}, ${subjectId}::uuid, ${reason}) as ok`
		);
		return rows[0]!.ok === true;
	});
}

/**
 * Decides on an open report. 'removed' deletes what was reported for good.
 * False if there is no open report or no right to decide.
 */
export async function decideReport(
	db: Db,
	scope: GroupScope,
	reportId: string,
	decision: Decision,
	reason: string
): Promise<boolean> {
	return withContext(db, scope, async (tx) => {
		const rows = await tx.execute<{ ok: boolean }>(
			sql`select app.decide_report(${reportId}::uuid, ${decision}, ${reason}) as ok`
		);
		return rows[0]!.ok === true;
	});
}
