// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { error, redirect, type RequestEvent } from '@sveltejs/kit';
import {
	groupForMember,
	markSeen,
	resolveGroupSlug,
	unseenCounts,
	type Area,
	type GroupScope
} from '@closeknit/db';
import { ORIGIN } from '$app/env/private';
import type { LangQuery } from '#lib/i18n/login.js';
import { getDb } from './db.js';
import { groupLabel, siteRoot } from './site.js';

/** `?lang=nl` when the language was picked by hand, so it survives a link or a redirect. */
export function langQuery(url: URL): LangQuery {
	const lang = url.searchParams.get('lang');
	return lang === 'nl' || lang === 'en' ? `?lang=${lang}` : '';
}

/**
 * Decides who gets in on a group's subdomain. Only active members do; their
 * group ends up in `locals.group`. Everyone else goes to the site, with the same
 * answer whether or not the group exists.
 */
export async function enterGroup(event: RequestEvent): Promise<void> {
	const { url, locals, request, route } = event;
	locals.group = null;
	const root = siteRoot(url, ORIGIN);
	const label = groupLabel(url.hostname, root);
	if (label === null || route.id === null || route.id === '/healthz') return;

	// Redirecting a form post to another host would run into the form-action policy.
	const isForm = request.method !== 'GET' && request.method !== 'HEAD';
	const leave = (path: string, status: 401 | 403 | 404): never => {
		if (isForm) error(status);
		// The only other origin this ever leads to is the site itself.
		redirect(303, `${root.origin}${path}`, { external: [root.origin] });
	};

	// `/` is the home page of the site and of a group; the rest of a group is in (groep).
	if (route.id !== '/' && !route.id.startsWith('/(groep)'))
		return leave(`${url.pathname}${url.search}`, 404);
	if (!locals.userId)
		return leave(`/inloggen?next=/groepen${langQuery(url).replace('?', '&')}`, 401);
	const groupId = await resolveGroupSlug(getDb(), label);
	const group = groupId && (await groupForMember(getDb(), groupId, locals.userId));
	if (!group || group.status !== 'active') return leave(`/groepen${langQuery(url)}`, 403);
	locals.group = group;
}

export interface GroupAccess {
	group: NonNullable<App.Locals['group']>;
	scope: GroupScope;
	isAdmin: boolean;
}

/** The group of this request. On the site itself, the pages of a group do not exist. */
export function requireGroup(locals: App.Locals): GroupAccess {
	if (!locals.group || !locals.userId) error(404);
	return {
		group: locals.group,
		scope: { groupId: locals.group.id, userId: locals.userId },
		isAdmin: locals.group.role !== 'member'
	};
}

/** The part of the group whose pages mark the area as seen. */
function areaOf(pathname: string): Area | null {
	if (pathname === '/prikbord' || pathname.startsWith('/prikbord/')) return 'board';
	// `/chat` only lists the conversations; messages count as seen in a chat itself.
	if (pathname.startsWith('/chat/')) return 'chat';
	if (pathname === '/agenda' || pathname.startsWith('/agenda/')) return 'calendar';
	return null;
}

/** What the frame of every page in a group needs; see GroupScreen. */
export async function groupFrame(locals: App.Locals, url: URL) {
	const { group, scope, isAdmin } = requireGroup(locals);
	const query = langQuery(url);
	const area = areaOf(url.pathname);
	const since = area ? await markSeen(getDb(), scope, area) : null;
	const unseen = await unseenCounts(getDb(), scope);
	return {
		lang: locals.lang,
		query,
		/** For `action`: keeps `?lang=` in front of the name of the action. */
		actionQuery: query ? (`${query}&` as const) : ('?' as const),
		groupName: group.name,
		isAdmin,
		groupsUrl: `${siteRoot(url, ORIGIN).origin}/groepen${query}`,
		unseen,
		/** The time before visiting this page's area, for marking what is new on it. */
		seenSince: since ? since.toISOString() : null
	};
}

/** The signed-in user, or off to the sign-in page and back here. */
export function requireUser(locals: App.Locals, url: URL): string {
	if (!locals.userId) {
		const lang = langQuery(url).replace('?', '&');
		redirect(303, `/inloggen?next=${encodeURIComponent(url.pathname)}${lang}`);
	}
	return locals.userId;
}
