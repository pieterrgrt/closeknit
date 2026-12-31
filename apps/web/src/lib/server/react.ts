// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail } from '@sveltejs/kit';
import {
	REACTION_KINDS,
	hasSqlState,
	setReaction,
	type GroupScope,
	type ReactionKind,
	type ReactionTarget
} from '@closeknit/db';
import { parseId } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';

/**
 * Sets or takes back a reaction from a form with `id`, `kind` (`thumb` or `heart`) and
 * `on` (`true` or `false`). Answers with the message it was for, so that the page
 * stays at it; or why it did not work.
 */
export async function takeReaction(scope: GroupScope, form: FormData, target: ReactionTarget) {
	const id = parseId(form.get('id'));
	const kind = REACTION_KINDS.find((k) => k === form.get('kind')) as ReactionKind | undefined;
	if (!id || !kind) return fail(400, { reactError: 'notAllowed' as const, target: id ?? '' });
	try {
		const done = await setReaction(getDb(), scope, target, id, kind, form.get('on') === 'true');
		return done ? { target: id } : fail(400, { reactError: 'notAllowed' as const, target: id });
	} catch (cause) {
		if (hasSqlState(cause, '54000'))
			return fail(429, { reactError: 'tooFast' as const, target: id });
		throw cause;
	}
}
