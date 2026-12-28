// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { subjectOfAddress } from './notice.ts';

const root = new URL('https://pantoffel.app');
const id = '0b7e4c1e-5d0f-4a55-9a43-0c7b1f0e2d11';

describe('subjectOfAddress', () => {
	it('reads what an address in a group points at', () => {
		const at = (path: string) => subjectOfAddress(`https://hof.pantoffel.app${path}`, root);
		expect(at(`/prikbord/${id}?lang=nl`)).toEqual({ slug: 'hof', kind: 'post', id });
		expect(at(`/agenda/${id}`)).toEqual({ slug: 'hof', kind: 'event', id });
		expect(at(`/uitleen/${id}/`)).toEqual({ slug: 'hof', kind: 'item', id });
		expect(at('/chat/groep')).toEqual({ slug: 'hof', kind: null, id: null });
		expect(at(`/constructor/${id}`)).toEqual({ slug: 'hof', kind: null, id: null });
		expect(at('/prikbord/1')).toEqual({ slug: 'hof', kind: null, id: null });
		expect(subjectOfAddress(` hof.pantoffel.app/prikbord/${id} `, root)?.id).toBe(id);
	});

	it('knows nothing about other addresses or plain words', () => {
		for (const text of [
			`https://pantoffel.app/prikbord/${id}`,
			`https://hof.pantoffel.app.example.org/prikbord/${id}`,
			'het prikbord van de Ahornstraat',
			'javascript:alert(1)',
			''
		])
			expect(subjectOfAddress(text, root)).toBeNull();
	});
});
