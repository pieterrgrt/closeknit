// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';

/**
 * Deletes expired sessions, and reports, notices and removals without a report six months
 * after the decision; all but the sessions count as reports. The periods are in
 * `app.purge_expired()`, `app.purge_removals()` and the privacy statement.
 */
export async function purgeExpired(db: Db): Promise<{ sessions: number; reports: number }> {
	const rows = await db.execute<{ sessions: number; reports: number }>(
		sql`select sessions, reports + app.purge_removals() as reports from app.purge_expired()`
	);
	return { sessions: rows[0]!.sessions, reports: rows[0]!.reports };
}
