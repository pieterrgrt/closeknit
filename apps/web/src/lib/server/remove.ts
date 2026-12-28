// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fail } from '@sveltejs/kit';
import { removeWithReason, type GroupScope, type RemovalKind } from '@closeknit/db';
import { LIMITS, cleanText } from '#lib/group-input.js';
import { getDb } from '#lib/server/db.js';

/**
 * Deletes a message, reply, chat message, activity, poll or item. One's own goes at once,
 * through `own`; that of someone else only with reasons, by an owner or admin. Null when it is gone,
 * otherwise what the action answers.
 */
export async function takeRemoval(
	{ scope, isAdmin }: { scope: GroupScope; isAdmin: boolean },
	form: FormData,
	kind: RemovalKind,
	id: string | null,
	own: (id: string) => Promise<boolean>
) {
	if (id && (await own(id))) return null;
	if (!id || !isAdmin) return fail(400, { error: 'notAllowed' as const });
	const removeTyped = String(form.get('reason') ?? '');
	const reason = cleanText(removeTyped, LIMITS.decisionReason);
	if (!reason) {
		return fail(400, { removeError: 'decisionReason' as const, target: id, removeTyped });
	}
	return (await removeWithReason(getDb(), scope, kind, id, reason))
		? null
		: fail(400, { error: 'notAllowed' as const });
}
