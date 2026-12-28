// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { langs, type Lang } from '#lib/i18n/login.js';
import { demoData } from './data';

describe('demoData', () => {
	it('has the same ids and structure in every language', () => {
		const shape = (lang: Lang) => {
			const d = demoData[lang];
			return {
				subgroups: d.subgroups.map((s) => s.id),
				events: d.events.map((e) => ({
					id: e.id,
					attendees: e.attendees,
					attending: e.attending
				})),
				posts: d.posts.map((p) => ({
					id: p.id,
					author: p.author,
					subgroup: p.subgroup,
					pinned: p.pinned ?? false,
					comments: p.comments.map((c) => c.author)
				})),
				items: d.items.map((i) => ({
					id: i.id,
					kind: i.kind,
					owner: i.owner
				})),
				poll: d.poll.options.map((o) => [o.id, o.votes] as const),
				channels: d.channels.map((c) => ({
					id: c.id,
					memberCount: c.members,
					messages: c.messages.map((m) => ({
						id: m.id,
						thread: (m.thread ?? []).map((t) => t.author)
					}))
				}))
			};
		};
		for (const lang of langs) {
			expect(shape(lang), lang).toEqual(shape('nl'));
			expect(demoData[lang].group.name).toBe(demoData.nl.group.name);
			expect(demoData[lang].group.place).toBe(demoData.nl.group.place);
		}
	});
});
