// SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
// SPDX-License-Identifier: AGPL-3.0-or-later

/**
 * Generates the images in static/ from the letters in src/lib/brand: favicon.svg,
 * favicon.ico (16, 32, 48), apple-touch-icon.png (180), icon-192/512.png,
 * icon-maskable-512.png and the share image og.png (1200 x 630).
 * Run after changing the brand: `node scripts/icons.mjs` (uses Playwright's Chromium).
 */

import { writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { letters } from '../src/lib/brand/letters.ts';

// The light theme of src/lib/styles/app.css.
const PAPER = '#e4e5d9';
const PANE = '#f7f7f1';
const INK = '#14213d';
const GREEN = '#2d6b50';
const BLUE = '#1f4a86';
const RED = '#b8251a';
const OCHRE = '#8f520a';
const HEADER = `<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
`;

/**
 * One window of the facade: the p on a green pane. Small icons get a heavier
 * letter so it stays readable.
 * @param {{ frame: number, stroke: number }} o
 */
function tile({ frame, stroke }) {
	const { d, width } = letters[0];
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
		`<rect width="100" height="100" fill="${INK}"/>` +
		`<rect x="${frame}" y="${frame}" width="${100 - 2 * frame}" height="${100 - 2 * frame}" fill="${GREEN}"/>` +
		`<path d="${d}" transform="translate(${50 - (width * 0.85) / 2} 60.6) scale(0.85)" fill="#fff" stroke="#fff" stroke-width="${stroke}" stroke-linejoin="round"/>` +
		`</svg>`
	);
}

/**
 * The tile for launchers that cut their own shape (`maskable`): green up to the
 * edges, the p small enough to stay inside the circle of 40% that is always kept.
 */
function maskable() {
	const { d, width } = letters[0];
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">` +
		`<rect width="100" height="100" fill="${GREEN}"/>` +
		`<path d="${d}" transform="translate(${50 - (width * 0.68) / 2} 58.5) scale(0.68)" fill="#fff" stroke="#fff" stroke-width="1.2" stroke-linejoin="round"/>` +
		`</svg>`
	);
}

/** The facade with all nine letters on one floor, some panes in a flat colour. */
function shareImage() {
	const [w, h, gap] = [96, 124, 16];
	const left = (1200 - 9 * w - 8 * gap) / 2;
	const panes = { 1: BLUE, 3: GREEN, 5: RED, 8: OCHRE };
	const windows = letters.map(({ char, d, width }, i) => {
		const ink = panes[i] ? '#fff' : INK;
		return (
			`<g transform="translate(${left + i * (w + gap)} 240)">` +
			`<rect width="${w}" height="${h}" fill="${panes[i] ?? PANE}" stroke="${INK}" stroke-width="4"/>` +
			`<path d="${d}" transform="translate(${(w - width) / 2} ${char === 'p' ? 76 : 94})" fill="${ink}" stroke="${ink}" stroke-width="${char === 'o' ? 2 : 0}"/></g>`
		);
	});
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 630">` +
		`<rect width="1200" height="630" fill="${PAPER}"/>` +
		`<rect y="470" width="1200" height="160" fill="${PANE}"/>` +
		`<g fill="none" stroke="${INK}" stroke-width="4"><path d="M0 470H1200M${left - 44} 470V160M${1200 - left + 44} 470V160"/>` +
		`<rect x="${left - 64}" y="134" width="${1200 - 2 * left + 128}" height="26"/></g>` +
		windows.join('') +
		`</svg>`
	);
}

const out = (name) => fileURLToPath(new URL(`../static/${name}`, import.meta.url));

const browser = await chromium.launch({
	executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined
});
const page = await browser.newPage();

/** @param {string} svg @param {number} size @param {number} [height] */
async function png(svg, size, height = size) {
	await page.setViewportSize({ width: size, height });
	await page.setContent(
		`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${height}px}</style>${svg}`
	);
	return page.screenshot({ omitBackground: true });
}

/** An ICO file that embeds PNG images, which every current browser reads. */
function ico(images) {
	const header = Buffer.alloc(6 + 16 * images.length);
	header.writeUInt16LE(0, 0);
	header.writeUInt16LE(1, 2);
	header.writeUInt16LE(images.length, 4);
	let offset = header.length;
	images.forEach(({ size, data }, i) => {
		const e = 6 + 16 * i;
		header.writeUInt8(size >= 256 ? 0 : size, e);
		header.writeUInt8(size >= 256 ? 0 : size, e + 1);
		header.writeUInt8(0, e + 2);
		header.writeUInt8(0, e + 3);
		header.writeUInt16LE(1, e + 4);
		header.writeUInt16LE(32, e + 6);
		header.writeUInt32LE(data.length, e + 8);
		header.writeUInt32LE(offset, e + 12);
		offset += data.length;
	});
	return Buffer.concat([header, ...images.map((i) => i.data)]);
}

writeFileSync(out('favicon.svg'), HEADER + tile({ frame: 7, stroke: 3 }) + '\n');

const small = [];
for (const size of [16, 32, 48]) {
	small.push({
		size,
		data: await png(
			tile(size <= 16 ? { frame: 6.25, stroke: 5 } : { frame: 6.25, stroke: 3 }),
			size
		)
	});
}
writeFileSync(out('favicon.ico'), ico(small));

// iOS rounds the corners itself, which would cut the frame.
writeFileSync(out('apple-touch-icon.png'), await png(tile({ frame: 0, stroke: 1.5 }), 180));
writeFileSync(out('icon-192.png'), await png(tile({ frame: 6, stroke: 1.5 }), 192));
writeFileSync(out('icon-512.png'), await png(tile({ frame: 6, stroke: 1.5 }), 512));
writeFileSync(out('icon-maskable-512.png'), await png(maskable(), 512));
writeFileSync(out('og.png'), await png(shareImage(), 1200, 630));

await browser.close();
console.log('Images written to static/.');
