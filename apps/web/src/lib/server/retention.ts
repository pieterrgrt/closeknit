// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { claimOverdueReports, purgeExpired } from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import { CONTACT } from '#lib/i18n/legal.js';
import { getDb } from '#lib/server/db.js';
import { mailOperator } from '#lib/server/mail.js';
import { pruneLimiters } from '#lib/server/rate-limit.js';

const HOUR = 60 * 60 * 1000;

/** Deletes what is past its period. A failure is logged and tried again an hour later. */
export async function cleanUp(purge = () => purgeExpired(getDb())): Promise<void> {
	pruneLimiters();
	try {
		const { sessions, reports } = await purge();
		if (sessions || reports)
			console.log(`[retention] deleted ${sessions} sessions, ${reports} reports`);
	} catch (error) {
		console.error('[retention] failed:', error);
	}
}

/** Tells our own address, once, about reports a group did not decide on within seven days. */
export async function passOnOverdue(
	claim = () => claimOverdueReports(getDb()),
	tell = (count: number) =>
		mailOperator(CONTACT, `${ORIGIN ?? 'http://closeknit.localhost:5173'}/beheer/meldingen`, count)
): Promise<void> {
	try {
		const count = await claim();
		if (count) await tell(count);
	} catch (error) {
		console.error('[reports] looking for overdue ones failed:', error);
	}
}

/** Called once at startup: does both now and every hour after. */
export function startCleaning(): void {
	const round = () => void Promise.all([cleanUp(), passOnOverdue()]);
	round();
	setInterval(round, HOUR).unref();
}
