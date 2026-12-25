<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- "New" next to what came after the member's last visit; shown as a word in a frame. -->
<script lang="ts">
	import { groupText } from '#lib/i18n/groups.js';
	import type { Lang } from '#lib/i18n/login.js';

	let {
		lang,
		since,
		at,
		mine = false
	}: {
		lang: Lang;
		/** The last visit before this one; null without one (nothing is marked then). */
		since: Date | null;
		/** When the message was written. */
		at: Date;
		/** Your own are never new to you. */
		mine?: boolean;
	} = $props();
</script>

{#if !mine && since && at > since}<span class="new">{groupText[lang].isNew}</span>{/if}

<style>
	.new {
		display: inline-block;
		padding: 0 6px;
		border: var(--line);
		background: var(--surface);
		color: var(--ink);
		font-size: 0.8em;
		font-weight: 600;
		line-height: 1.5;
		text-transform: uppercase;
	}
</style>
