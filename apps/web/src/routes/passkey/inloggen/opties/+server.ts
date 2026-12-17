// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, json } from '@sveltejs/kit';
import { generateAuthenticationOptions } from '@simplewebauthn/server';
import { isPrivateAddress, passkeyAttemptsPerIp } from '#lib/server/rate-limit.js';
import { challenges, relyingParty, setChallengeCookie } from '#lib/server/webauthn.js';
import type { RequestHandler } from './$types';

/**
 * Step 1 of signing in with a passkey. No list of credentials: the browser
 * offers the passkeys it has for this site.
 */
export const POST: RequestHandler = async ({ url, cookies, getClientAddress }) => {
	const ip = getClientAddress();
	if (!isPrivateAddress(ip) && !passkeyAttemptsPerIp.take(ip)) error(429);

	const options = await generateAuthenticationOptions({
		rpID: relyingParty(url.origin).id,
		userVerification: 'preferred'
	});
	setChallengeCookie(
		cookies,
		challenges.put({ challenge: options.challenge, purpose: 'login', userId: null })
	);
	return json(options);
};
