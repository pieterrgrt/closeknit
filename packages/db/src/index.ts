// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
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
	getMyUrgentMail,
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
	setMyUrgentMail,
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
	type AccountActivity,
	type AccountComment,
	type AccountExport,
	type AccountGroup,
	type AccountMessage,
	type AccountPasskey,
	type AccountPost,
	type AccountProfile,
	type AccountReport,
	type GroupComment,
	type GroupEvent,
	type GroupExport,
	type GroupItem,
	type GroupMessage,
	type GroupPoll,
	type GroupPost,
	type GroupReport
} from './export.ts';
export {
	BOARD_PAGE,
	claimUrgentMail,
	createComment,
	createPost,
	deleteComment,
	deletePost,
	getPost,
	listPosts,
	setPinned,
	updateComment,
	updatePost,
	type Author,
	type Comment,
	type NewPost,
	type Post
} from './board.ts';
export {
	CHAT_PAGE,
	deleteMessage,
	listMessages,
	searchMessages,
	sendMessage,
	updateMessage,
	type ChatMessage,
	type ChatSearchResult
} from './chat.ts';
export { SEARCH_MAX, likePattern } from './search.ts';
export {
	REPORT_REASONS,
	claimReportMail,
	createMessageReport,
	createReport,
	decideReport,
	listMyRemovals,
	listMyReports,
	listOpenReports,
	removeWithReason,
	type Decision,
	type MyReport,
	type OpenReport,
	type Removal,
	type RemovalKind,
	type ReportKind,
	type ReportReason,
	type ReportStatus,
	type ReportSubject
} from './reports.ts';
export {
	NOTICE_REASONS,
	claimOverdueReports,
	decideNotice,
	decideOverdueReport,
	isOperator,
	listOpenNotices,
	listOverdueReports,
	submitNotice,
	type NewNotice,
	type NoticeKind,
	type NoticeLang,
	type NoticeReason,
	type OpenNotice,
	type OverdueReport
} from './notices.ts';
export {
	FEED_DAYS,
	PAST_SHOWN,
	UPCOMING_MAX,
	cancelEvent,
	createCalendarFeed,
	cancelEventSeries,
	createEvent,
	createEventSeries,
	deleteEvent,
	feedContext,
	getEvent,
	hasCalendarFeed,
	listEvents,
	listFeedEvents,
	revokeCalendarFeed,
	setAttendance,
	updateEvent,
	type Attendance,
	type Attendee,
	type CalendarEvent,
	type EditedEvent,
	type FeedEvent,
	type EventDetail,
	type NewEvent,
	type NewEventSeries
} from './events.ts';
export {
	CLOSED_POLLS_SHOWN,
	OPEN_POLLS_MAX,
	closePoll,
	createPoll,
	deletePoll,
	listPolls,
	vote,
	type NewPoll,
	type Poll,
	type PollOption
} from './polls.ts';
export {
	ITEMS_MAX,
	createItem,
	deleteItem,
	getItem,
	listItems,
	listMyLoans,
	requestItem,
	setItemStatus,
	updateItem,
	withdrawRequest,
	type Item,
	type ItemKind,
	type ItemLoan,
	type ItemRequest,
	type ItemStatus,
	type NewItem
} from './items.ts';
export {
	REACTION_KINDS,
	reactionsFor,
	setReaction,
	type ReactionKind,
	type ReactionTarget,
	type Reactions
} from './reactions.ts';
export {
	BUILDING_FIELDS,
	getBuildingInfo,
	saveBuildingInfo,
	type BuildingField,
	type BuildingInfo,
	type BuildingTexts
} from './building-info.ts';
export { UNSEEN_MAX, markSeen, unseenCounts, type SeenArea, type UnseenCounts } from './seen.ts';
