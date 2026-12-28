// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { describe, expect, it } from 'vitest';
import { langs, type Lang } from './login.ts';

/** What a text looks like without its words: the keys, and which are functions. */
function shape(value: unknown): unknown {
	if (Array.isArray(value)) return value.map(shape);
	if (value !== null && typeof value === 'object') {
		return Object.fromEntries(
			Object.keys(value)
				.sort()
				.map((key) => [key, shape((value as Record<string, unknown>)[key])])
		);
	}
	return typeof value;
}

const modules = import.meta.glob<Record<string, unknown>>(['./*.ts', '!./*.spec.ts'], {
	eager: true
});

// The privacy statement, the terms and the translation of the legal notice are in Dutch and
// English only; login.ts also has a list of names per language.
const texts = Object.entries(modules)
	.filter(([file]) => file !== './legal.ts')
	.flatMap(([file, exported]) =>
		Object.entries(exported)
			.filter(([name]) => name.endsWith('Text'))
			.map(([name, text]) => ({ name: `${file} ${name}`, text: text as Record<Lang, unknown> }))
	);

describe('the texts of the interface', () => {
	it('are all found', () => {
		expect(texts.length).toBeGreaterThanOrEqual(14);
	});

	it.each(texts)('$name has the same keys in every language', ({ text }) => {
		expect(Object.keys(text).sort()).toEqual([...langs].sort());
		for (const lang of langs) expect(shape(text[lang]), lang).toEqual(shape(text.nl));
	});
});
