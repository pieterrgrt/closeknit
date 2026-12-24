// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import type { NewNotice, NoticeKind } from '@closeknit/db';
import { parseId } from '#lib/group-input.js';
import { groupLabel } from './site.js';

const KINDS: Record<string, NoticeKind> = { prikbord: 'post', agenda: 'event', uitleen: 'item' };

/** What an address typed into the notice form points at; null if it is not in one of our groups. */
export function subjectOfAddress(typed: string, root: URL): NewNotice['subject'] {
	const text = typed.trim();
	let url: URL;
	try {
		url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
	} catch {
		return null;
	}
	const slug = groupLabel(url.hostname, root);
	if (!slug) return null;
	const [, section = '', raw = ''] = url.pathname.split('/');
	const id = parseId(raw);
	const kind = id && Object.hasOwn(KINDS, section) ? KINDS[section]! : null;
	return { slug, kind, id: kind && id };
}
