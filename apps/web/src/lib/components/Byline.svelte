<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Who wrote something, and when: under a message or a reply. -->
<script lang="ts">
	import type { Author } from '@closeknit/db';
	import { boardText } from '#lib/i18n/board.js';
	import type { Lang } from '#lib/i18n/login.js';

	let {
		lang,
		author,
		when,
		at,
		floor = null,
		edited = null
	}: {
		lang: Lang;
		author: Author;
		when: string;
		at: Date;
		floor?: string | null;
		edited?: string | null;
	} = $props();
	const t = $derived(boardText[lang]);
</script>

<p class="meta">
	<span class="name">{author.name ?? t.noName}</span>
	{#if author.unit}· {t.unitShort(author.unit)}{/if}
	· <time datetime={at.toISOString()}>{when}</time>
	{#if floor}· {t.forFloor(floor)}{/if}
	{#if edited}· {t.edited(edited)}{/if}
</p>

<style>
	.meta {
		overflow-wrap: anywhere;
	}

	.name {
		font-weight: 600;
		color: var(--ink);
	}
</style>
