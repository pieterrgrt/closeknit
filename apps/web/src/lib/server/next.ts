// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Where to go after signing in. Only a fixed set of our own pages: anything else
 * in `?next=` is ignored, so a sign-in link cannot send people elsewhere.
 */
const ALLOWED = /^\/(?:groepen(?:\/nieuw)?|uitnodiging\/[A-Za-z0-9_-]{43})$/;

export function safeNext(value: string | null): string | null {
	return value && ALLOWED.test(value) ? value : null;
}
