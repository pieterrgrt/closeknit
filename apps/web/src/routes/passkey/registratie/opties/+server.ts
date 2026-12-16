// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, json } from '@sveltejs/kit';
import { generateRegistrationOptions } from '@simplewebauthn/server';
import { listCredentialIds, schema, withContext } from '@closeknit/db';
import { eq } from 'drizzle-orm';
import { getDb } from '#lib/server/db.js';
import { challenges, relyingParty, setChallengeCookie, userHandle } from '#lib/server/webauthn.js';
import type { RequestHandler } from './$types';

/** Step 1 of adding a passkey: only for someone who is signed in. */
export const POST: RequestHandler = async ({ locals, url, cookies }) => {
	const userId = locals.userId;
	if (!userId) error(401);

	const db = getDb();
	const [user] = await withContext(db, { userId }, (tx) =>
		tx.select({ email: schema.users.email }).from(schema.users).where(eq(schema.users.id, userId))
	);
	if (!user) error(401);

	const rp = relyingParty(url.origin);
	const options = await generateRegistrationOptions({
		rpName: rp.name,
		rpID: rp.id,
		userName: user.email,
		userID: userHandle(userId),
		attestationType: 'none',
		excludeCredentials: (await listCredentialIds(db, userId)).map((c) => ({
			id: c.credentialId,
			transports: c.transports
		})),
		// A discoverable credential, so signing in needs no e-mail address.
		authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' }
	});
	setChallengeCookie(
		cookies,
		challenges.put({ challenge: options.challenge, purpose: 'register', userId })
	);
	return json(options);
};
