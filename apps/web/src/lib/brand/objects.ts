// SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * The flat shapes behind the windows of the home page, in the order of the
 * letters, each in a square of 100 with the even-odd rule.
 */
export const objects = [
	// ladder
	{
		colour: 'rood',
		d: 'M28 4h7v12h30V4h7v92h-7V79H35v17h-7zM35 23v13h30V23zM35 43v13h30V43zM35 63v9h30v-9z'
	},
	// drill
	{ colour: 'blauw', d: 'M8 26h50v7h14v5h24v6H72v5H58v5H38l5 26h7v12H14V80h7l-5-26H8z' },
	// glass
	{ colour: 'oker', d: 'M24 8h52l-3 24a23 23 0 0 1-19 20v32h16v8H30v-8h16V52a23 23 0 0 1-19-20z' },
	// parcel
	{ colour: 'groen', d: 'M10 24h34v26h12V24h34v64H10zM10 12h34v8H10zM56 12h34v8H56z' },
	// broom
	{ colour: 'pruim', d: 'M46 4h8v50h16l10 38H66l-3-16v16H53V76v16H43V76l-3 16H20l10-38h16z' },
	// key
	{
		colour: 'rood',
		d: 'M28 28a22 22 0 1 0 20 31h13v11h9V59h8v14h10V41H48a22 22 0 0 0-20-13zm-2 14a8 8 0 1 1 0 16 8 8 0 0 1 0-16z'
	},
	// drop
	{ colour: 'blauw', d: 'M50 6c14 22 28 36 28 54a28 28 0 0 1-56 0C22 42 36 28 50 6z' },
	// speech balloon
	{ colour: 'groen', d: 'M8 16h84v52H48L28 88V68H8z' },
	// plant
	{
		colour: 'oker',
		d: 'M46 60V42C22 42 14 28 14 12c22 0 33 9 36 22 3-14 14-22 36-22 0 18-9 30-32 30v18h22l-6 34H30l-6-34z'
	}
] as const;
