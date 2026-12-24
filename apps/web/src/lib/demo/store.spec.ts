// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { demoFor } from './store.svelte';

describe('demoFor', () => {
	it('keeps the Dutch and English state apart', () => {
		const nl = demoFor('nl');
		const en = demoFor('en');
		expect(nl).not.toBe(en);
		expect(nl.poll).not.toBe(en.poll);
		expect(nl.poll.question).toBe('Nieuwe sloten op de fietsenkelder?');
		expect(en.poll.question).toBe('New locks for the bike cellar?');
		expect(en.items[0]).not.toBe(nl.items[0]);
	});
});
