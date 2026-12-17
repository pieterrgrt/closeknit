// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Cookies } from '@sveltejs/kit';

export const SESSION_COOKIE = 'closeknit_session';

/**
 * HttpOnly, SameSite=Lax, whole site. SvelteKit adds Secure by default
 * (except on http://localhost, so tests and development work).
 */
export function setSessionCookie(cookies: Cookies, token: string, expiresAt: Date): void {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		expires: expiresAt
	});
}

export function clearSessionCookie(cookies: Cookies): void {
	cookies.delete(SESSION_COOKIE, { path: '/' });
}
