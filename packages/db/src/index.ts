// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

export { createDb, assertRlsEnforced, type Database, type Db, type Tx } from './client.ts';
export { withContext, resolveGroupSlug, type RequestContext } from './context.ts';
export * as schema from './schema.ts';
export {
	SESSION_DAYS,
	consumeLoginToken,
	createLoginToken,
	createSession,
	deleteOtherSessions,
	deleteSession,
	generateToken,
	getSessionUser,
	hashToken,
	normalizeEmail
} from './auth.ts';
export {
	addPasskey,
	deletePasskey,
	listCredentialIds,
	listPasskeys,
	passkeyForLogin,
	passkeyUsed,
	type LoginPasskey,
	type NewPasskey,
	type PasskeySummary
} from './passkeys.ts';
export {
	TOO_MANY_GROUPS,
	addFloor,
	approveMember,
	createGroup,
	createInvite,
	deleteSubgroup,
	getDisplayName,
	groupForMember,
	hasSqlState,
	inviteForToken,
	listInvites,
	listMembers,
	listMyGroups,
	listSubgroups,
	redeemInvite,
	removeMember,
	revokeInvite,
	setDisplayName,
	setMyFloor,
	type GroupScope,
	type GroupType,
	type InvitePreview,
	type InviteSummary,
	type Member,
	type MemberStatus,
	type MyGroup,
	type NewGroup,
	type Role,
	type Subgroup
} from './groups.ts';
export { deleteAccount, deleteGroup, transferOwnership } from './deleting.ts';
export { purgeExpired } from './retention.ts';
export {
	exportAccount,
	exportGroup,
	type AccountComment,
	type AccountExport,
	type AccountGroup,
	type AccountMessage,
	type AccountPasskey,
	type AccountPost,
	type AccountProfile,
	type AccountReport,
	type GroupComment,
	type GroupExport,
	type GroupMessage,
	type GroupPost,
	type GroupReport
} from './export.ts';
export {
	BOARD_PAGE,
	createComment,
	createPost,
	deleteComment,
	deletePost,
	getPost,
	listPosts,
	setPinned,
	type Author,
	type Comment,
	type NewPost,
	type Post
} from './board.ts';
export { CHAT_PAGE, deleteMessage, listMessages, sendMessage, type ChatMessage } from './chat.ts';
export {
	REPORT_REASONS,
	createReport,
	decideReport,
	listMyRemovals,
	listMyReports,
	listOpenReports,
	type Decision,
	type MyReport,
	type OpenReport,
	type Removal,
	type ReportReason,
	type ReportStatus,
	type ReportSubject
} from './reports.ts';
