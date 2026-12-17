// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Database schema.
 *
 * Multi-tenancy: one database, and every group-bound table carries a `group_id`.
 * Isolation is enforced by Postgres Row Level Security. The app connects as a
 * role that is subject to RLS and sets the current group per transaction with
 * `withContext()`; see `context.ts` and `docs/architecture.md`.
 *
 * M0 contains `groups`, the anchor for every tenant. M1 adds the global account
 * tables (`users`, `login_tokens`, `sessions`, `passkeys`). M2 adds who is in a
 * group (`memberships`, `subgroups`, `subgroup_members`, `invites`). M3 starts with
 * the notice board (`actors`, `posts`, `comments`), `reports` and the chat (`messages`). The full data model is proposed
 * in `docs/data-model.md` and lands in later milestones.
 */

import { sql } from 'drizzle-orm';
import {
	bigint,
	boolean,
	check,
	foreignKey,
	index,
	integer,
	pgPolicy,
	pgTable,
	primaryKey,
	text,
	timestamp,
	unique,
	uuid
} from 'drizzle-orm/pg-core';

export const groups = pgTable(
	'groups',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		slug: text('slug').notNull().unique(),
		name: text('name').notNull(),
		type: text('type', { enum: ['building', 'association', 'other'] })
			.notNull()
			.default('building'),
		/** New members wait until an owner or admin lets them in. */
		requireApproval: boolean('require_approval').notNull().default(false),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		check('groups_slug_format', sql`${t.slug} ~ '^[a-z0-9]([a-z0-9-]{1,38})[a-z0-9]$'`),
		check('groups_type', sql`${t.type} in ('building', 'association', 'other')`),
		pgPolicy('groups_isolation', {
			for: 'all',
			using: sql`${t.id} = app.current_group_id()`,
			withCheck: sql`${t.id} = app.current_group_id()`
		})
	]
).enableRLS();

/**
 * A person with a login on this server. Global, not group-bound.
 *
 * The app role sees only the signed-in user's own row. New users are created by
 * `app.consume_login_token()`, which runs as the owner.
 */
export const users = pgTable(
	'users',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		email: text('email').notNull().unique(),
		displayName: text('display_name'),
		realName: text('real_name'),
		locale: text('locale').notNull().default('nl'),
		timeZone: text('time_zone').notNull().default('Europe/Amsterdam'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		check('users_email_normalized', sql`${t.email} = lower(btrim(${t.email}))`),
		pgPolicy('users_self_select', {
			for: 'select',
			using: sql`${t.id} = app.current_user_id()`
		}),
		pgPolicy('users_self_update', {
			for: 'update',
			using: sql`${t.id} = app.current_user_id()`,
			withCheck: sql`${t.id} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * Magic links: single use, 15 minutes. Only the SHA-256 of the token is stored.
 *
 * RLS is on without any policy, so the app role cannot read or write this table
 * directly; it goes through `app.create_login_token()` and
 * `app.consume_login_token()`.
 */
export const loginTokens = pgTable(
	'login_tokens',
	{
		tokenHash: text('token_hash').primaryKey(),
		email: text('email').notNull(),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		usedAt: timestamp('used_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [index('login_tokens_email_idx').on(t.email)]
).enableRLS();

/**
 * Signed-in sessions. `id` is the SHA-256 of the cookie token.
 *
 * The app role may create, list and end the signed-in user's own sessions.
 * Looking a session up by its token, before any user context exists, goes
 * through `app.session_user()`.
 */
export const sessions = pgTable(
	'sessions',
	{
		id: text('id').primaryKey(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		lastSeenAt: timestamp('last_seen_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('sessions_user_id_idx').on(t.userId),
		pgPolicy('sessions_own', {
			for: 'all',
			using: sql`${t.userId} = app.current_user_id()`,
			withCheck: sql`${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * Passkeys (WebAuthn credentials). `credential_id` and `public_key` are
 * base64url. A passkey holds no secret: the private key stays on the device.
 *
 * The app role may list, add and remove the signed-in user's own passkeys.
 * Signing in with one, before any user context exists, goes through
 * `app.passkey_for_login()` and `app.passkey_used()`.
 */
export const passkeys = pgTable(
	'passkeys',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		credentialId: text('credential_id').notNull().unique(),
		publicKey: text('public_key').notNull(),
		counter: bigint('counter', { mode: 'number' }).notNull().default(0),
		transports: text('transports')
			.array()
			.notNull()
			.default(sql`'{}'::text[]`),
		name: text('name').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		lastUsedAt: timestamp('last_used_at', { withTimezone: true })
	},
	(t) => [
		index('passkeys_user_id_idx').on(t.userId),
		pgPolicy('passkeys_own', {
			for: 'all',
			using: sql`${t.userId} = app.current_user_id()`,
			withCheck: sql`${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * Who is in a group. Rows are created only by `app.create_group()` and
 * `app.redeem_invite()`, so the app role cannot add anyone without an invite.
 *
 * Writing also depends on who is asking: `app.member_role()` is the role of the
 * signed-in user in the current group, or null without an active membership.
 */
export const memberships = pgTable(
	'memberships',
	{
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		userId: uuid('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		role: text('role', { enum: ['owner', 'admin', 'member'] })
			.notNull()
			.default('member'),
		status: text('status', { enum: ['pending', 'active'] }).notNull(),
		/** House number, as the member wrote it. */
		unit: text('unit'),
		joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		primaryKey({ columns: [t.groupId, t.userId] }),
		index('memberships_user_id_idx').on(t.userId),
		check('memberships_role', sql`${t.role} in ('owner', 'admin', 'member')`),
		check('memberships_status', sql`${t.status} in ('pending', 'active')`),
		// Your own row also while you wait; the others once you are in; who is
		// waiting only for owners and admins.
		pgPolicy('memberships_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and (${t.userId} = app.current_user_id() or app.member_role() in ('owner', 'admin') or (app.member_role() = 'member' and ${t.status} = 'active'))`
		}),
		pgPolicy('memberships_approve', {
			for: 'update',
			using: sql`${t.groupId} = app.current_group_id() and ${t.role} = 'member' and app.member_role() in ('owner', 'admin')`,
			withCheck: sql`${t.groupId} = app.current_group_id() and ${t.status} = 'active'`
		}),
		// Leaving (not for an owner: the group would be left without one), and
		// removing: an admin removes members, an owner also admins.
		pgPolicy('memberships_delete', {
			for: 'delete',
			using: sql`${t.groupId} = app.current_group_id() and ${t.role} <> 'owner' and (${t.userId} = app.current_user_id() or app.member_role() = 'owner' or (app.member_role() = 'admin' and ${t.role} = 'member'))`
		})
	]
).enableRLS();

/** A floor, stairwell or working group within a group. */
export const subgroups = pgTable(
	'subgroups',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		name: text('name').notNull(),
		kind: text('kind', { enum: ['floor', 'stairwell', 'working_group', 'other'] })
			.notNull()
			.default('floor'),
		position: integer('position').notNull().default(0),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		// Also the target of the composite key in `subgroup_members`.
		unique('subgroups_group_id_id_unique').on(t.groupId, t.id),
		unique('subgroups_group_id_name_unique').on(t.groupId, t.name),
		check('subgroups_kind', sql`${t.kind} in ('floor', 'stairwell', 'working_group', 'other')`),
		pgPolicy('subgroups_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null`
		}),
		pgPolicy('subgroups_insert', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin')`
		}),
		pgPolicy('subgroups_delete', {
			for: 'delete',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin')`
		})
	]
).enableRLS();

/** The composite keys keep a member, a subgroup and their group together. */
export const subgroupMembers = pgTable(
	'subgroup_members',
	{
		groupId: uuid('group_id').notNull(),
		subgroupId: uuid('subgroup_id').notNull(),
		userId: uuid('user_id').notNull()
	},
	(t) => [
		primaryKey({ columns: [t.subgroupId, t.userId] }),
		index('subgroup_members_member_idx').on(t.groupId, t.userId),
		foreignKey({
			name: 'subgroup_members_subgroup_fk',
			columns: [t.groupId, t.subgroupId],
			foreignColumns: [subgroups.groupId, subgroups.id]
		}).onDelete('cascade'),
		foreignKey({
			name: 'subgroup_members_member_fk',
			columns: [t.groupId, t.userId],
			foreignColumns: [memberships.groupId, memberships.userId]
		}).onDelete('cascade'),
		// Follows what the policy on `memberships` lets you see of that person.
		pgPolicy('subgroup_members_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and exists (select 1 from memberships m where m.group_id = ${t.groupId} and m.user_id = ${t.userId})`
		}),
		pgPolicy('subgroup_members_insert_own', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and ${t.userId} = app.current_user_id() and app.member_role() is not null`
		}),
		pgPolicy('subgroup_members_delete_own', {
			for: 'delete',
			using: sql`${t.groupId} = app.current_group_id() and ${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * Invitations: one link, also shown as a QR code. Only the SHA-256 of the token
 * is stored, so a link can be shown once and never again.
 *
 * Only owners and admins of the group see and make them. Using one, before the
 * person is a member, goes through `app.invite_for_token()` and
 * `app.redeem_invite()`.
 */
export const invites = pgTable(
	'invites',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		tokenHash: text('token_hash').notNull().unique(),
		createdBy: uuid('created_by').references(() => users.id, { onDelete: 'set null' }),
		expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
		/** Null: no limit. */
		maxUses: integer('max_uses'),
		uses: integer('uses').notNull().default(0),
		revokedAt: timestamp('revoked_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('invites_group_id_idx').on(t.groupId),
		check('invites_max_uses', sql`${t.maxUses} is null or ${t.maxUses} > 0`),
		pgPolicy('invites_admin_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin')`
		}),
		pgPolicy('invites_admin_insert', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin') and ${t.createdBy} = app.current_user_id()`
		}),
		pgPolicy('invites_admin_revoke', {
			for: 'update',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin')`,
			withCheck: sql`${t.groupId} = app.current_group_id()`
		})
	]
).enableRLS();

/**
 * Who writes: content points to an actor, not to a user, so that a message from
 * a member on another server can look the same later on. For now every actor is
 * a user of this server.
 *
 * The app role sees only the signed-in user's own actor. `app.my_actor()` makes
 * it when it is first needed; names of other authors come from
 * `app.author_names()`.
 */
export const actors = pgTable(
	'actors',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		kind: text('kind', { enum: ['local', 'remote'] })
			.notNull()
			.default('local'),
		userId: uuid('user_id')
			.unique()
			.references(() => users.id, { onDelete: 'cascade' }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		check('actors_kind', sql`${t.kind} in ('local', 'remote')`),
		pgPolicy('actors_own', {
			for: 'select',
			using: sql`${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * The notice board. `subgroup_id` says which floor a message is for; everyone in
 * the group can read it. Deleting is for real: there is no hidden copy.
 */
export const posts = pgTable(
	'posts',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		/** Null: for the whole group. */
		subgroupId: uuid('subgroup_id'),
		authorActorId: uuid('author_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		body: text('body').notNull().default(''),
		pinned: boolean('pinned').notNull().default(false),
		/** The global ActivityPub URI and the server it came from; both null for now. */
		apId: text('ap_id').unique(),
		originServer: text('origin_server'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		// The target of the composite key in `comments`.
		unique('posts_group_id_id_unique').on(t.groupId, t.id),
		index('posts_board_idx').on(t.groupId, t.createdAt, t.id),
		index('posts_author_idx').on(t.authorActorId),
		index('posts_subgroup_idx').on(t.groupId, t.subgroupId),
		// In the migration: ON DELETE SET NULL (subgroup_id), so `group_id` stays.
		foreignKey({
			name: 'posts_subgroup_fk',
			columns: [t.groupId, t.subgroupId],
			foreignColumns: [subgroups.groupId, subgroups.id]
		}).onDelete('set null'),
		check('posts_title_length', sql`char_length(${t.title}) between 1 and 120`),
		check('posts_body_length', sql`char_length(${t.body}) <= 5000`),
		pgPolicy('posts_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null`
		}),
		// Pinning is a second step, for owners and admins.
		pgPolicy('posts_insert', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and not ${t.pinned} and ${t.authorActorId} in (select a.id from actors a where a.user_id = app.current_user_id())`
		}),
		// The app role may only update `pinned`.
		pgPolicy('posts_pin', {
			for: 'update',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin')`,
			withCheck: sql`${t.groupId} = app.current_group_id()`
		}),
		pgPolicy('posts_delete', {
			for: 'delete',
			using: sql`${t.groupId} = app.current_group_id() and (app.member_role() in ('owner', 'admin') or (app.member_role() is not null and ${t.authorActorId} in (select a.id from actors a where a.user_id = app.current_user_id())))`
		})
	]
).enableRLS();

/** Replies to a message on the notice board, in one flat list. */
export const comments = pgTable(
	'comments',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id').notNull(),
		postId: uuid('post_id').notNull(),
		authorActorId: uuid('author_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		body: text('body').notNull(),
		apId: text('ap_id').unique(),
		originServer: text('origin_server'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('comments_post_idx').on(t.groupId, t.postId, t.createdAt),
		index('comments_author_idx').on(t.authorActorId),
		foreignKey({
			name: 'comments_post_fk',
			columns: [t.groupId, t.postId],
			foreignColumns: [posts.groupId, posts.id]
		}).onDelete('cascade'),
		check('comments_body_length', sql`char_length(${t.body}) between 1 and 2000`),
		pgPolicy('comments_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null`
		}),
		pgPolicy('comments_insert', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and ${t.authorActorId} in (select a.id from actors a where a.user_id = app.current_user_id())`
		}),
		pgPolicy('comments_delete', {
			for: 'delete',
			using: sql`${t.groupId} = app.current_group_id() and (app.member_role() in ('owner', 'admin') or (app.member_role() is not null and ${t.authorActorId} in (select a.id from actors a where a.user_id = app.current_user_id())))`
		})
	]
).enableRLS();

/**
 * Reports of a message or reply, and how an owner or admin of the group decided
 * (DSA art. 16 and 17). Members report and admins decide through `app.report()` and
 * `app.decide_report()`; the app role only reads. A report keeps no copy of the
 * text: once the message or reply is deleted, its id becomes null and the report
 * keeps only whose it was, of when, and why it went.
 */
export const reports = pgTable(
	'reports',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		subjectKind: text('subject_kind').notNull(),
		/** The message, or for a reply the message it belongs to. */
		postId: uuid('post_id'),
		commentId: uuid('comment_id').references(() => comments.id, { onDelete: 'set null' }),
		subjectAuthorActorId: uuid('subject_author_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		subjectCreatedAt: timestamp('subject_created_at', { withTimezone: true }).notNull(),
		reporterActorId: uuid('reporter_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		reason: text('reason').notNull(),
		explanation: text('explanation').notNull().default(''),
		status: text('status').notNull().default('open'),
		decisionReason: text('decision_reason'),
		decidedByActorId: uuid('decided_by_actor_id').references(() => actors.id, {
			onDelete: 'set null'
		}),
		decidedAt: timestamp('decided_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('reports_group_idx').on(t.groupId, t.status, t.createdAt),
		index('reports_post_idx').on(t.postId),
		index('reports_comment_idx').on(t.commentId),
		index('reports_reporter_idx').on(t.reporterActorId),
		index('reports_subject_author_idx').on(t.subjectAuthorActorId),
		// In the migration: ON DELETE SET NULL (post_id), so `group_id` stays.
		foreignKey({
			name: 'reports_post_fk',
			columns: [t.groupId, t.postId],
			foreignColumns: [posts.groupId, posts.id]
		}).onDelete('set null'),
		check('reports_subject_kind', sql`${t.subjectKind} in ('post', 'comment')`),
		check(
			'reports_reason',
			sql`${t.reason} in ('illegal', 'harassment', 'privacy', 'spam', 'other')`
		),
		check('reports_explanation_length', sql`char_length(${t.explanation}) <= 2000`),
		check('reports_status', sql`${t.status} in ('open', 'removed', 'kept')`),
		check(
			'reports_decision',
			sql`(${t.status} = 'open' and ${t.decidedAt} is null and ${t.decisionReason} is null) or (${t.status} <> 'open' and ${t.decidedAt} is not null and char_length(${t.decisionReason}) between 1 and 2000)`
		),
		// Owners and admins see every report in the group; a member only their own.
		pgPolicy('reports_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and (app.member_role() in ('owner', 'admin') or (app.member_role() is not null and ${t.reporterActorId} in (select a.id from actors a where a.user_id = app.current_user_id())))`
		})
	]
).enableRLS();

/**
 * The chat: one conversation for the whole group (`subgroup_id` null) and one per
 * floor. A floor's chat is only for the members of that floor; it goes with the
 * floor when that is removed. Nothing is edited: a message is sent or deleted.
 */
export const messages = pgTable(
	'messages',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		/** Null: the chat of the whole group. */
		subgroupId: uuid('subgroup_id'),
		authorActorId: uuid('author_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		body: text('body').notNull(),
		/** The global ActivityPub URI and the server it came from; both null for now. */
		apId: text('ap_id').unique(),
		originServer: text('origin_server'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('messages_chat_idx').on(t.groupId, t.subgroupId, t.createdAt, t.id),
		index('messages_author_idx').on(t.authorActorId),
		foreignKey({
			name: 'messages_subgroup_fk',
			columns: [t.groupId, t.subgroupId],
			foreignColumns: [subgroups.groupId, subgroups.id]
		}).onDelete('cascade'),
		check('messages_body_length', sql`char_length(${t.body}) between 1 and 2000`),
		// The group's chat for every member; a floor's chat for who is on that floor.
		pgPolicy('messages_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and (${t.subgroupId} is null or exists (select 1 from subgroup_members sm where sm.subgroup_id = ${t.subgroupId} and sm.user_id = app.current_user_id()))`
		}),
		pgPolicy('messages_insert', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and (${t.subgroupId} is null or exists (select 1 from subgroup_members sm where sm.subgroup_id = ${t.subgroupId} and sm.user_id = app.current_user_id())) and ${t.authorActorId} in (select a.id from actors a where a.user_id = app.current_user_id())`
		}),
		// Your own, or as owner or admin any message in a chat you can read.
		pgPolicy('messages_delete', {
			for: 'delete',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and (${t.subgroupId} is null or exists (select 1 from subgroup_members sm where sm.subgroup_id = ${t.subgroupId} and sm.user_id = app.current_user_id())) and (app.member_role() in ('owner', 'admin') or ${t.authorActorId} in (select a.id from actors a where a.user_id = app.current_user_id()))`
		})
	]
).enableRLS();
