// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Handing over a group, deleting a group and deleting an account.
 *
 * Deleting is for real: the foreign keys take everything that belongs to the row
 * along. The app role cannot do any of this itself; the functions in the database
 * check the right to it.
 */

import { sql, type SQL } from 'drizzle-orm';
import type { Db } from './client.ts';
import { withContext, type RequestContext } from './context.ts';
import type { GroupScope } from './groups.ts';

async function ask(db: Db, context: RequestContext, call: SQL): Promise<boolean> {
	return withContext(db, context, async (tx) => {
		const rows = await tx.execute<{ ok: boolean }>(sql`select ${call} as ok`);
		return rows[0]!.ok === true;
	});
}

/**
 * Makes an active member the owner and the old owner an admin. False without the
 * right to it or without such a member. Throws `TOO_MANY_GROUPS` if that person
 * already owns as many groups as allowed.
 */
export function transferOwnership(db: Db, scope: GroupScope, memberId: string): Promise<boolean> {
	return ask(db, scope, sql`app.transfer_ownership(${memberId}::uuid)`);
}

/** Deletes the group and everything in it; false for anyone but the owner. */
export function deleteGroup(db: Db, scope: GroupScope): Promise<boolean> {
	return ask(db, scope, sql`app.delete_group()`);
}

/** Deletes the account and everything of it; false while the user owns a group. */
export function deleteAccount(db: Db, userId: string): Promise<boolean> {
	return ask(db, { userId }, sql`app.delete_account()`);
}
