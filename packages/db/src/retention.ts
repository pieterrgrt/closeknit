// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { sql } from 'drizzle-orm';
import type { Db } from './client.ts';

/**
 * Deletes expired sessions, and reports and notices six months after they were decided. The
 * periods are in `app.purge_expired()` and in the privacy statement.
 */
export async function purgeExpired(db: Db): Promise<{ sessions: number; reports: number }> {
	const rows = await db.execute<{ sessions: number; reports: number }>(
		sql`select sessions, reports from app.purge_expired()`
	);
	return { sessions: rows[0]!.sessions, reports: rows[0]!.reports };
}
