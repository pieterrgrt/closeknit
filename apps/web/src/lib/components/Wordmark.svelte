<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The word closeknit on one line, each letter from another typeface. -->
<script lang="ts">
	import { wordmark } from '#lib/brand/wordmark.js';

	let { height = 32 }: { height?: number } = $props();
</script>

<svg
	{height}
	width={Math.round((height * wordmark.width) / wordmark.height)}
	viewBox={wordmark.viewBox}
	fill="currentColor"
	role="img"
	aria-label="Closeknit"
>
	{#each wordmark.letters as letter (letter.char)}
		<path
			d={letter.d}
			transform="translate({letter.x} 0)"
			stroke="currentColor"
			stroke-width={letter.stroke}
		/>
	{/each}
</svg>

<style>
	svg {
		display: block;
		flex-shrink: 0;
	}
</style>
