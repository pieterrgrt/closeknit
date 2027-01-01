// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** How close an agreed return day is: within three days, or already past. */

export type ReturnState = 'soon' | 'late';

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * `returnBy` and `today` are both `YYYY-MM-DD` in Europe/Amsterdam. Null while
 * the day is more than three days away.
 */
export function returnState(returnBy: string, today: string): ReturnState | null {
	if (returnBy < today) return 'late';
	const days = Math.round(
		(Date.parse(`${returnBy}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / DAY_MS
	);
	return days <= 3 ? 'soon' : null;
}
