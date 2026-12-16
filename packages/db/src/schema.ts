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
 * tables (`users`, `login_tokens`, `sessions`, `passkeys`). The full data model is proposed
 * in `docs/data-model.md` and lands in later milestones.
 */

import { sql } from 'drizzle-orm';
import {
	bigint,
	check,
	index,
	pgPolicy,
	pgTable,
	text,
	timestamp,
	uuid
} from 'drizzle-orm/pg-core';

export const groups = pgTable(
	'groups',
	{
		id: uuid('id').primaryKey().defaultRandom(),
		slug: text('slug').notNull().unique(),
		name: text('name').notNull(),
		createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow()
	},
	(t) => [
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
