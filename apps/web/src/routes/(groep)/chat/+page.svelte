<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { chatText } from '#lib/i18n/chat.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(chatText[data.lang]);
	const channels = $derived([
		{ kanaal: 'groep', name: t.wholeGroup, note: t.wholeGroupNote },
		...data.floors.map((f) => ({ kanaal: f.id, name: f.name, note: t.floorNote }))
	]);
</script>

<!-- resolve() takes no query with a route that has a parameter, so it comes after it. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>
	<ul class="channels" aria-label={t.channels}>
		{#each channels as channel (channel.kanaal)}
			<li>
				<a href={resolve('/(groep)/chat/[kanaal]', { kanaal: channel.kanaal }) + data.query}>
					<span class="name">{channel.name}</span>
					<span class="hint">{channel.note}</span>
				</a>
			</li>
		{/each}
	</ul>
	{#if !data.floors.length}
		<p class="hint">{t.noFloor}</p>
	{/if}
</GroupScreen>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.channels {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.channels a {
		min-height: 44px;
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 14px 0;
		border-bottom: 1px solid var(--rule);
		color: inherit;
		text-decoration: none;
	}

	.name {
		font-weight: 600;
		color: var(--ink);
		overflow-wrap: anywhere;
	}

	.channels a:hover .name {
		text-decoration: underline;
		text-underline-offset: 3px;
	}
</style>
