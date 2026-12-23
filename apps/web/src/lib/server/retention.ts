// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { purgeExpired } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { limiters } from '#lib/server/rate-limit.js';

const HOUR = 60 * 60 * 1000;

/** Deletes what is past its period. A failure is logged and tried again an hour later. */
export async function cleanUp(purge = () => purgeExpired(getDb())): Promise<void> {
	for (const limiter of limiters) limiter.prune();
	try {
		const { sessions, reports } = await purge();
		if (sessions || reports)
			console.log(`[retention] deleted ${sessions} sessions, ${reports} reports`);
	} catch (error) {
		console.error('[retention] failed:', error);
	}
}

/** Called once at startup: cleans up now and every hour after. */
export function startCleaning(): void {
	void cleanUp();
	setInterval(cleanUp, HOUR).unref();
}
