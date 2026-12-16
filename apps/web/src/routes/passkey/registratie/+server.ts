// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, json } from '@sveltejs/kit';
import { verifyRegistrationResponse, type RegistrationResponseJSON } from '@simplewebauthn/server';
import { addPasskey } from '@closeknit/db';
import { getDb } from '#lib/server/db.js';
import {
	challenges,
	passkeyName,
	relyingParty,
	takeChallengeCookie,
	toBase64Url
} from '#lib/server/webauthn.js';
import type { RequestHandler } from './$types';

/** Step 2 of adding a passkey: check the new credential and store it. */
export const POST: RequestHandler = async ({ locals, url, cookies, request }) => {
	const userId = locals.userId;
	if (!userId) error(401);

	const challenge = challenges.take(takeChallengeCookie(cookies), 'register', userId);
	if (!challenge) error(400, 'challenge');

	const rp = relyingParty(url.origin);
	let verification;
	try {
		verification = await verifyRegistrationResponse({
			response: (await request.json()) as RegistrationResponseJSON,
			expectedChallenge: challenge,
			expectedOrigin: rp.origin,
			expectedRPID: rp.id,
			requireUserVerification: false
		});
	} catch {
		error(400, 'invalid');
	}
	if (!verification.verified) error(400, 'invalid');

	const { credential } = verification.registrationInfo;
	try {
		await addPasskey(getDb(), userId, {
			credentialId: credential.id,
			publicKey: toBase64Url(credential.publicKey),
			counter: credential.counter,
			transports: credential.transports ?? [],
			name: passkeyName(request.headers.get('user-agent'))
		});
	} catch {
		// Most likely the credential is already registered.
		error(409, 'exists');
	}
	return json({ ok: true });
};
