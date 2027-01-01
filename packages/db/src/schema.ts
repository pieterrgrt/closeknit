// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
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
 * the notice board (`actors`, `posts`, `comments`), `reports` and the chat (`messages`).
 * M4: the calendar (`events`, `event_attendees`), `polls` and the lending corner
 * (`items`, `item_requests`). The full data model is in `docs/data-model.md`.
 */

import { sql } from 'drizzle-orm';
import {
	bigint,
	boolean,
	check,
	date,
	foreignKey,
	index,
	integer,
	pgPolicy,
	pgTable,
	primaryKey,
	text,
	timestamp,
	unique,
	uuid,
	type AnyPgColumn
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
		/** Whether urgent notice-board messages of this group are also sent by e-mail. */
		urgentMail: boolean('urgent_mail').notNull().default(true),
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
 * When a member last opened the notice board, the chat or the calendar of a group, so
 * that what is new since can be shown. Own rows only, and only readable: writing goes
 * through `app.mark_seen()`, counting through `app.unseen_counts()`. It goes with the
 * membership, and so with the account.
 */
export const lastSeen = pgTable(
	'last_seen',
	{
		groupId: uuid('group_id').notNull(),
		userId: uuid('user_id').notNull(),
		area: text('area', { enum: ['board', 'chat', 'calendar'] }).notNull(),
		seenAt: timestamp('seen_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		primaryKey({ columns: [t.groupId, t.userId, t.area] }),
		foreignKey({
			name: 'last_seen_member_fk',
			columns: [t.groupId, t.userId],
			foreignColumns: [memberships.groupId, memberships.userId]
		}).onDelete('cascade'),
		check('last_seen_area', sql`${t.area} in ('board', 'chat', 'calendar')`),
		pgPolicy('last_seen_select_own', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and ${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * A member's reaction (a thumb or a heart) to a message on the board or in the chat:
 * at most one of each kind per member and message. The app role reads its own rows and
 * no more; setting a reaction and counting them go through `app.set_reaction()` and
 * `app.reaction_counts()`, which look at the floor a message is for. Reactions go with
 * the membership, the message and the group.
 */
export const reactions = pgTable(
	'reactions',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id').notNull(),
		userId: uuid('user_id').notNull(),
		/** Exactly one of `post_id` and `message_id` is set. */
		postId: uuid('post_id').references(() => posts.id, { onDelete: 'cascade' }),
		messageId: uuid('message_id').references(() => messages.id, { onDelete: 'cascade' }),
		kind: text('kind', { enum: ['thumb', 'heart'] }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		foreignKey({
			name: 'reactions_member_fk',
			columns: [t.groupId, t.userId],
			foreignColumns: [memberships.groupId, memberships.userId]
		}).onDelete('cascade'),
		unique('reactions_post_unique').on(t.userId, t.postId, t.kind),
		unique('reactions_message_unique').on(t.userId, t.messageId, t.kind),
		index('reactions_post_idx').on(t.postId),
		index('reactions_message_idx').on(t.messageId),
		check('reactions_kind', sql`${t.kind} in ('thumb', 'heart')`),
		check(
			'reactions_one_target',
			sql`(${t.postId} is not null and ${t.messageId} is null) or (${t.postId} is null and ${t.messageId} is not null)`
		),
		pgPolicy('reactions_select_own', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and ${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * A member's subscription link for the group calendar: one per member per group.
 * Only the SHA-256 of the token is stored, so the link is shown once when it is
 * made. The app role sees only its own row; making, revoking and looking up a
 * feed before any context exists go through `app.create_calendar_feed()`,
 * `app.revoke_calendar_feed()` and `app.feed_context()`. It goes with the
 * membership and the account.
 */
export const calendarFeeds = pgTable(
	'calendar_feeds',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id').notNull(),
		userId: uuid('user_id').notNull(),
		tokenHash: text('token_hash').notNull().unique(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		unique('calendar_feeds_member_unique').on(t.groupId, t.userId),
		index('calendar_feeds_group_idx').on(t.groupId),
		foreignKey({
			name: 'calendar_feeds_member_fk',
			columns: [t.groupId, t.userId],
			foreignColumns: [memberships.groupId, memberships.userId]
		}).onDelete('cascade'),
		pgPolicy('calendar_feeds_select_own', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and ${t.userId} = app.current_user_id()`
		})
	]
).enableRLS();

/**
 * What neighbours often ask about the building: house rules, the waste schedule,
 * contacts and emergency numbers, in plain text and at most 4000 characters per
 * field. One row per group. Every active member reads it; an owner or admin
 * writes it, under their own id. It goes with the group.
 */
export const buildingInfo = pgTable(
	'building_info',
	{
		groupId: uuid('group_id')
			.primaryKey()
			.references(() => groups.id, { onDelete: 'cascade' }),
		houseRules: text('house_rules').notNull().default(''),
		wasteSchedule: text('waste_schedule').notNull().default(''),
		contacts: text('contacts').notNull().default(''),
		emergency: text('emergency').notNull().default(''),
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
		updatedBy: uuid('updated_by').references(() => users.id, { onDelete: 'set null' })
	},
	(t) => [
		check('building_info_house_rules_length', sql`char_length(${t.houseRules}) <= 4000`),
		check('building_info_waste_schedule_length', sql`char_length(${t.wasteSchedule}) <= 4000`),
		check('building_info_contacts_length', sql`char_length(${t.contacts}) <= 4000`),
		check('building_info_emergency_length', sql`char_length(${t.emergency}) <= 4000`),
		pgPolicy('building_info_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null`
		}),
		pgPolicy('building_info_insert', {
			for: 'insert',
			withCheck: sql`${t.groupId} = app.current_group_id() and ${t.updatedBy} = app.current_user_id() and app.member_role() in ('owner', 'admin')`
		}),
		pgPolicy('building_info_update', {
			for: 'update',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() in ('owner', 'admin')`,
			withCheck: sql`${t.groupId} = app.current_group_id() and ${t.updatedBy} = app.current_user_id() and app.member_role() in ('owner', 'admin')`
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
		/** When the author last changed the title or text; null until then. */
		editedAt: timestamp('edited_at', { withTimezone: true }),
		/** Mailed to whoever it is for at once; set when it is written, never later. */
		urgent: boolean('urgent').notNull().default(false),
		/** When `app.claim_urgent_mail()` handed out the addresses: once per message. */
		urgentMailedAt: timestamp('urgent_mailed_at', { withTimezone: true }),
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
		/** When the author last changed the text; null until then. */
		editedAt: timestamp('edited_at', { withTimezone: true }),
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
 * Reports of a message, reply or chat message, and how an owner or admin of the group decided
 * (DSA art. 16 and 17). Members report and admins decide through `app.report()`,
 * `app.report_message()` and `app.decide_report()`; the app role only reads. A report keeps no copy of the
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
		/** A chat message; then `post_id` and `comment_id` are null. */
		messageId: uuid('message_id').references((): AnyPgColumn => messages.id, {
			onDelete: 'set null'
		}),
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
		/** When `app.claim_report_mail()` handed out the addresses: once per report. */
		mailedAt: timestamp('mailed_at', { withTimezone: true }),
		/** When Pantoffel was told that the group had not decided within seven days. */
		escalatedAt: timestamp('escalated_at', { withTimezone: true }),
		/** Decided by Pantoffel instead of the group. */
		byOperator: boolean('by_operator').notNull().default(false),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('reports_group_idx').on(t.groupId, t.status, t.createdAt),
		index('reports_post_idx').on(t.postId),
		index('reports_comment_idx').on(t.commentId),
		index('reports_message_idx').on(t.messageId),
		index('reports_reporter_idx').on(t.reporterActorId),
		index('reports_subject_author_idx').on(t.subjectAuthorActorId),
		// In the migration: ON DELETE SET NULL (post_id), so `group_id` stays.
		foreignKey({
			name: 'reports_post_fk',
			columns: [t.groupId, t.postId],
			foreignColumns: [posts.groupId, posts.id]
		}).onDelete('set null'),
		check('reports_subject_kind', sql`${t.subjectKind} in ('post', 'comment', 'message')`),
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
 * What an owner or admin deleted of someone else without a report, and why, so the
 * writer can read it (DSA art. 17). No copy of the text. Closed to the app role:
 * written through `app.remove_with_reason()`, read by the writer through
 * `app.my_direct_removals()`.
 */
export const removals = pgTable(
	'removals',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		subjectKind: text('subject_kind').notNull(),
		subjectAuthorActorId: uuid('subject_author_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		subjectCreatedAt: timestamp('subject_created_at', { withTimezone: true }).notNull(),
		reason: text('reason').notNull(),
		removedByActorId: uuid('removed_by_actor_id').references(() => actors.id, {
			onDelete: 'set null'
		}),
		removedAt: timestamp('removed_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('removals_subject_author_idx').on(t.groupId, t.subjectAuthorActorId),
		index('removals_removed_at_idx').on(t.removedAt),
		check(
			'removals_subject_kind',
			sql`${t.subjectKind} in ('post', 'comment', 'message', 'event', 'poll', 'item')`
		),
		check('removals_reason_length', sql`char_length(${t.reason}) between 1 and 2000`)
	]
).enableRLS();

/**
 * The chat: one conversation for the whole group (`subgroup_id` null) and one per
 * floor. A floor's chat is only for the members of that floor; it goes with the
 * floor when that is removed. Only the author can change the text of a message.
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
		/** When the author last changed the text; null until then. */
		editedAt: timestamp('edited_at', { withTimezone: true }),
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

/** The signed-in user's own actor; the policy on `actors` shows no other. */
const ownActor = sql.raw('(select a.id from actors a where a.user_id = app.current_user_id())');

/**
 * The calendar. An activity is for the whole group, or for one floor and then only
 * its members see it. The app role only reads; writing goes through functions such
 * as `app.create_event()`, which check membership, role and floor.
 */
export const events = pgTable(
	'events',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		/** Null: for the whole group. */
		subgroupId: uuid('subgroup_id'),
		/** The series this activity repeats in, or null for a one-off. */
		seriesId: uuid('series_id'),
		/** Most people who can come, or null for no maximum. */
		capacity: integer('capacity'),
		authorActorId: uuid('author_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		description: text('description').notNull().default(''),
		location: text('location').notNull().default(''),
		startsAt: timestamp('starts_at', { withTimezone: true }).notNull(),
		endsAt: timestamp('ends_at', { withTimezone: true }),
		canceledAt: timestamp('canceled_at', { withTimezone: true }),
		/** When the author last changed the activity; null until then. */
		editedAt: timestamp('edited_at', { withTimezone: true }),
		apId: text('ap_id').unique(),
		originServer: text('origin_server'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		unique('events_group_id_id_unique').on(t.groupId, t.id),
		index('events_calendar_idx').on(t.groupId, t.startsAt, t.id),
		index('events_author_idx').on(t.authorActorId),
		index('events_subgroup_idx').on(t.groupId, t.subgroupId),
		foreignKey({
			name: 'events_subgroup_fk',
			columns: [t.groupId, t.subgroupId],
			foreignColumns: [subgroups.groupId, subgroups.id]
		}).onDelete('cascade'),
		check('events_title_length', sql`char_length(${t.title}) between 1 and 120`),
		check('events_description_length', sql`char_length(${t.description}) <= 2000`),
		check('events_location_length', sql`char_length(${t.location}) <= 120`),
		check('events_end_after_start', sql`${t.endsAt} is null or ${t.endsAt} > ${t.startsAt}`),
		check('events_capacity_range', sql`${t.capacity} is null or ${t.capacity} between 1 and 500`),
		pgPolicy('events_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.sees_floor(${t.subgroupId})`
		})
	]
).enableRLS();

/** Who comes to an activity, or may come. Whoever sees the activity sees them. */
export const eventAttendees = pgTable(
	'event_attendees',
	{
		eventId: uuid('event_id').notNull(),
		groupId: uuid('group_id').notNull(),
		actorId: uuid('actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		status: text('status', { enum: ['going', 'maybe'] }).notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		primaryKey({ columns: [t.eventId, t.actorId] }),
		index('event_attendees_actor_idx').on(t.actorId),
		foreignKey({
			name: 'event_attendees_event_fk',
			columns: [t.groupId, t.eventId],
			foreignColumns: [events.groupId, events.id]
		}).onDelete('cascade'),
		check('event_attendees_status', sql`${t.status} in ('going', 'maybe')`),
		// The policy on `events` applies inside this one.
		pgPolicy('event_attendees_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and ${t.eventId} in (select e.id from events e)`
		})
	]
).enableRLS();

/** Polls, for the whole group or for one floor. Written only through functions. */
export const polls = pgTable(
	'polls',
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
		question: text('question').notNull(),
		/** More than one answer allowed. */
		multiple: boolean('multiple').notNull().default(false),
		closesAt: timestamp('closes_at', { withTimezone: true }),
		/** Closed by hand, before `closes_at`. */
		closedAt: timestamp('closed_at', { withTimezone: true }),
		apId: text('ap_id').unique(),
		originServer: text('origin_server'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		unique('polls_group_id_id_unique').on(t.groupId, t.id),
		index('polls_list_idx').on(t.groupId, t.createdAt, t.id),
		index('polls_author_idx').on(t.authorActorId),
		index('polls_subgroup_idx').on(t.groupId, t.subgroupId),
		foreignKey({
			name: 'polls_subgroup_fk',
			columns: [t.groupId, t.subgroupId],
			foreignColumns: [subgroups.groupId, subgroups.id]
		}).onDelete('cascade'),
		check('polls_question_length', sql`char_length(${t.question}) between 1 and 200`),
		pgPolicy('polls_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.sees_floor(${t.subgroupId})`
		})
	]
).enableRLS();

export const pollOptions = pgTable(
	'poll_options',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id').notNull(),
		pollId: uuid('poll_id').notNull(),
		position: integer('position').notNull(),
		label: text('label').notNull()
	},
	(t) => [
		// The target of the composite key in `poll_votes`.
		unique('poll_options_poll_id_id_unique').on(t.pollId, t.id),
		unique('poll_options_label_unique').on(t.pollId, t.label),
		index('poll_options_poll_idx').on(t.groupId, t.pollId),
		foreignKey({
			name: 'poll_options_poll_fk',
			columns: [t.groupId, t.pollId],
			foreignColumns: [polls.groupId, polls.id]
		}).onDelete('cascade'),
		check('poll_options_label_length', sql`char_length(${t.label}) between 1 and 80`),
		pgPolicy('poll_options_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and ${t.pollId} in (select p.id from polls p)`
		})
	]
).enableRLS();

/**
 * Votes are secret: the app role reads only the signed-in user's own rows. Counts
 * come from `app.poll_results()`, which never says who voted what.
 */
export const pollVotes = pgTable(
	'poll_votes',
	{
		pollId: uuid('poll_id').notNull(),
		optionId: uuid('option_id').notNull(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		actorId: uuid('actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' })
	},
	(t) => [
		primaryKey({ columns: [t.optionId, t.actorId] }),
		index('poll_votes_poll_idx').on(t.pollId, t.actorId),
		index('poll_votes_actor_idx').on(t.actorId),
		index('poll_votes_group_idx').on(t.groupId),
		foreignKey({
			name: 'poll_votes_option_fk',
			columns: [t.pollId, t.optionId],
			foreignColumns: [pollOptions.pollId, pollOptions.id]
		}).onDelete('cascade'),
		pgPolicy('poll_votes_own', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and ${t.actorId} in ${ownActor}`
		})
	]
).enableRLS();

/** The lending corner: things to borrow or to have. Written only through functions. */
export const items = pgTable(
	'items',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id')
			.notNull()
			.references(() => groups.id, { onDelete: 'cascade' }),
		ownerActorId: uuid('owner_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		kind: text('kind', { enum: ['lend', 'give'] }).notNull(),
		title: text('title').notNull(),
		description: text('description').notNull().default(''),
		status: text('status', { enum: ['available', 'reserved', 'lent', 'gone'] })
			.notNull()
			.default('available'),
		apId: text('ap_id').unique(),
		originServer: text('origin_server'),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
		/** When the status last changed. */
		updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
		/** When the owner last changed the title or description; null until then. */
		editedAt: timestamp('edited_at', { withTimezone: true }),
		/** The agreed day it should come back, while lent. */
		returnBy: date('return_by')
	},
	(t) => [
		unique('items_group_id_id_unique').on(t.groupId, t.id),
		index('items_list_idx').on(t.groupId, t.createdAt, t.id),
		index('items_owner_idx').on(t.ownerActorId),
		check('items_kind', sql`${t.kind} in ('lend', 'give')`),
		check('items_status', sql`${t.status} in ('available', 'reserved', 'lent', 'gone')`),
		check('items_title_length', sql`char_length(${t.title}) between 1 and 100`),
		check('items_description_length', sql`char_length(${t.description}) <= 1000`),
		pgPolicy('items_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null`
		})
	]
).enableRLS();

/** Who asked for a thing. Only the owner of it and who asked can read this, not the admins. */
export const itemRequests = pgTable(
	'item_requests',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		groupId: uuid('group_id').notNull(),
		itemId: uuid('item_id').notNull(),
		requesterActorId: uuid('requester_actor_id')
			.notNull()
			.references(() => actors.id, { onDelete: 'cascade' }),
		message: text('message').notNull().default(''),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		unique('item_requests_item_requester_unique').on(t.itemId, t.requesterActorId),
		index('item_requests_requester_idx').on(t.requesterActorId),
		index('item_requests_item_idx').on(t.groupId, t.itemId),
		foreignKey({
			name: 'item_requests_item_fk',
			columns: [t.groupId, t.itemId],
			foreignColumns: [items.groupId, items.id]
		}).onDelete('cascade'),
		check('item_requests_message_length', sql`char_length(${t.message}) <= 300`),
		pgPolicy('item_requests_select', {
			for: 'select',
			using: sql`${t.groupId} = app.current_group_id() and app.member_role() is not null and (${t.requesterActorId} in ${ownActor} or ${t.itemId} in (select i.id from items i where i.owner_actor_id in ${ownActor}))`
		})
	]
).enableRLS();

/**
 * Who runs this server and handles notices for it (DSA art. 16). The app role cannot
 * read or change this table; `app.is_operator()` answers for the signed-in user only.
 * Operators are added by hand, as the owner role: see `docs/deploy.md`.
 */
export const operators = pgTable('operators', {
	userId: uuid('user_id')
		.primaryKey()
		.references(() => users.id, { onDelete: 'cascade' }),
	createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
}).enableRLS();

/**
 * Notices from the form on the site, which works without an account (DSA art. 16).
 * The app role cannot read them: it hands them in through `app.submit_notice()`, and
 * operators read and decide through `app.operator_notices()` and
 * `app.operator_decide_notice()`. Name and address may only be missing for sexual
 * abuse of children. If the address in the notice is that of a message, activity or
 * thing, `subject_kind` and `subject_id` say which; no copy of its text is kept.
 */
export const notices = pgTable(
	'notices',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		/** Where it is, as the notifier wrote it. */
		location: text('location').notNull(),
		reason: text('reason').notNull(),
		explanation: text('explanation').notNull(),
		notifierName: text('notifier_name'),
		notifierEmail: text('notifier_email'),
		/** The language of the form, for the e-mails about it. */
		locale: text('locale').notNull(),
		groupId: uuid('group_id').references(() => groups.id, { onDelete: 'set null' }),
		subjectKind: text('subject_kind'),
		subjectId: uuid('subject_id'),
		subjectAuthorActorId: uuid('subject_author_actor_id').references(() => actors.id, {
			onDelete: 'set null'
		}),
		subjectCreatedAt: timestamp('subject_created_at', { withTimezone: true }),
		status: text('status').notNull().default('open'),
		decisionReason: text('decision_reason'),
		decidedAt: timestamp('decided_at', { withTimezone: true }),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
		index('notices_status_idx').on(t.status, t.createdAt),
		index('notices_group_idx').on(t.groupId),
		index('notices_subject_author_idx').on(t.subjectAuthorActorId),
		check('notices_location_length', sql`char_length(${t.location}) between 1 and 500`),
		check(
			'notices_reason',
			sql`${t.reason} in ('illegal', 'harassment', 'privacy', 'child_abuse', 'other')`
		),
		check('notices_explanation_length', sql`char_length(${t.explanation}) between 1 and 5000`),
		check(
			'notices_notifier',
			sql`${t.reason} = 'child_abuse' or (${t.notifierName} is not null and ${t.notifierEmail} is not null)`
		),
		check('notices_notifier_name_length', sql`char_length(${t.notifierName}) between 1 and 100`),
		check('notices_notifier_email_length', sql`char_length(${t.notifierEmail}) between 3 and 254`),
		check('notices_locale', sql`${t.locale} in ('nl', 'en', 'de', 'fr', 'es', 'it')`),
		check('notices_subject_kind', sql`${t.subjectKind} in ('post', 'event', 'item')`),
		check('notices_status', sql`${t.status} in ('open', 'removed', 'kept')`),
		check(
			'notices_decision',
			sql`(${t.status} = 'open' and ${t.decidedAt} is null and ${t.decisionReason} is null) or (${t.status} <> 'open' and ${t.decidedAt} is not null and char_length(${t.decisionReason}) between 1 and 2000)`
		)
	]
).enableRLS();
