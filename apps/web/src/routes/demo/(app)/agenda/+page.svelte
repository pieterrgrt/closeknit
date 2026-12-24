<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import EventRow from '#lib/components/EventRow.svelte';
	import { demoData } from '#lib/demo/data.js';
	import { demoFor } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(demoText[lang]);
	const content = $derived(demoData[lang]);
	const demo = $derived(demoFor(lang));
</script>

<svelte:head>
	<title>{t.agenda.title(content.group.name)}</title>
</svelte:head>

<div class="page">
	<header class="head">
		<h1>{t.agenda.heading}</h1>
		<p class="meta">{t.agenda.lead}</p>
	</header>

	{#each demo.events as event (event.id)}
		<EventRow {lang} {event} detailed />
	{/each}
</div>

<style>
	.page {
		max-width: 680px;
		padding: 22px 20px 0;
		display: flex;
		flex-direction: column;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-bottom: 14px;
		margin-bottom: 4px;
		border-bottom: var(--line);
	}
</style>
