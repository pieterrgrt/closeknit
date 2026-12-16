// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, json } from '@sveltejs/kit';
import {
	verifyAuthenticationResponse,
	type AuthenticationResponseJSON
} from '@simplewebauthn/server';
import { createSession, passkeyForLogin, passkeyUsed } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import { setSessionCookie } from '#lib/server/session.js';
import {
	challenges,
	fromBase64Url,
	relyingParty,
	takeChallengeCookie
} from '#lib/server/webauthn.js';
import type { RequestHandler } from './$types';

/** Step 2 of signing in with a passkey: check the signature and start a session. */
export const POST: RequestHandler = async ({ url, cookies, request }) => {
	const challenge = challenges.take(takeChallengeCookie(cookies), 'login', null);
	if (!challenge) error(400, 'challenge');

	const response = (await request.json().catch(() => null)) as AuthenticationResponseJSON | null;
	if (typeof response?.id !== 'string') error(400, 'invalid');
	const db = getDb();
	const passkey = await passkeyForLogin(db, response.id);
	if (!passkey) error(400, 'invalid');

	const rp = relyingParty(url.origin);
	let verification;
	try {
		verification = await verifyAuthenticationResponse({
			response,
			expectedChallenge: challenge,
			expectedOrigin: rp.origin,
			expectedRPID: rp.id,
			credential: {
				id: response.id,
				publicKey: fromBase64Url(passkey.publicKey),
				counter: passkey.counter,
				transports: passkey.transports
			},
			requireUserVerification: false
		});
	} catch {
		error(400, 'invalid');
	}
	if (!verification.verified) error(400, 'invalid');

	const userId = await passkeyUsed(db, response.id, verification.authenticationInfo.newCounter);
	if (!userId) error(400, 'invalid');

	const session = await createSession(db, userId);
	setSessionCookie(cookies, url, session.token, session.expiresAt);
	return json({ ok: true });
};
