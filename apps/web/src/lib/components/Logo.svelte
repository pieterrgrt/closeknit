<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The mark: one window of the facade with the p, in the accent of the group. -->
<script lang="ts">
	import { letters } from '#lib/brand/letters.js';

	let { size = 28 }: { size?: number } = $props();
	const p = letters[0];
</script>

<svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
	<path
		d={p.d}
		transform="translate({50 - (p.width * 0.85) / 2} 60.6) scale(0.85)"
		fill="currentColor"
		stroke="currentColor"
		stroke-width="2"
	/>
</svg>

<style>
	svg {
		flex-shrink: 0;
		display: block;
		border: var(--line);
		background: var(--accent);
		color: var(--on-accent);
	}
</style>
