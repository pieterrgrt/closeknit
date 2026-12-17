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
