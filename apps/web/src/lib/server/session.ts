// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { Cookies } from '@sveltejs/kit';
import { ORIGIN } from '$app/env/private';
import { cookieDomain, siteRoot } from './site.js';

export const SESSION_COOKIE = 'closeknit_session';

/**
 * HttpOnly, SameSite=Lax, whole site including the groups' subdomains (which are
 * all this same app; never point another subdomain at a server we do not run). SvelteKit adds Secure by default
 * (except on http://localhost, so tests and development work).
 */
export function setSessionCookie(cookies: Cookies, url: URL, token: string, expiresAt: Date): void {
	cookies.set(SESSION_COOKIE, token, {
		path: '/',
		domain: cookieDomain(url, siteRoot(url, ORIGIN)),
		httpOnly: true,
		sameSite: 'lax',
		expires: expiresAt
	});
}

export function clearSessionCookie(cookies: Cookies, url: URL): void {
	cookies.delete(SESSION_COOKIE, {
		path: '/',
		domain: cookieDomain(url, siteRoot(url, ORIGIN))
	});
}
