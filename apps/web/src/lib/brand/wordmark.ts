// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

import { letters } from './letters.ts';

const GAP = 9;
/** The hairline o gets a thicker line, so it holds next to the others at small sizes. */
const STROKES: Partial<Record<string, number>> = { o: 5, t: 2.5, c: 1.5 };
const TOP = 88;
const BOTTOM = 14;

let x = 2;
const placed = letters.map((letter) => {
	const at = { ...letter, x: Math.round(x * 10) / 10, stroke: STROKES[letter.char] ?? 0 };
	x += letter.width + GAP;
	return at;
});
const width = Math.ceil(x - GAP + 2);
const height = TOP + BOTTOM;

/** The letters on one baseline, for the footer and the share image. */
export const wordmark = { letters: placed, width, height, viewBox: `0 -${TOP} ${width} ${height}` };
