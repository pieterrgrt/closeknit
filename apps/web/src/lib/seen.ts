// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/** Whether something was written after the last visit to the area it is in. */
export function isNew(createdAt: Date | string, seenSince: string | null): boolean {
	if (!seenSince) return false;
	return new Date(createdAt).getTime() > new Date(seenSince).getTime();
}
