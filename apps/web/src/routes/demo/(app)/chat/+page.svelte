<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { demoData } from '#lib/demo/data.js';
	import { demoFor } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(demoText[lang]);
	const content = $derived(demoData[lang]);
	const demo = $derived(demoFor(lang));
	const query = $derived(`?lang=${lang}`);
</script>

<svelte:head>
	<title>{t.chat.title(content.group.name)}</title>
</svelte:head>

<div class="page">
	<header class="head">
		<h1>{t.chat.heading}</h1>
		<p class="meta">{t.chat.lead}</p>
	</header>

	<ul class="list">
		{#each demo.channels as channel (channel.id)}
			{@const last = channel.messages.at(-1)}
			<li>
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={resolve('/demo/(app)/chat/[kanaal]', { kanaal: channel.id }) + query}>
					<span class="name"># {channel.name}</span>
					<span class="meta">{t.chat.members(channel.members)} · {channel.note}</span>
					{#if last}
						<span class="last">{last.author}: {last.body}</span>
					{/if}
				</a>
			</li>
		{/each}
	</ul>
</div>

<style>
	.page {
		max-width: 680px;
		padding: 22px 20px 0;
		display: flex;
		flex-direction: column;
		gap: 16px;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-bottom: 14px;
		border-bottom: var(--line);
	}

	.list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.list a {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding: 14px 0;
		border-bottom: var(--hairline);
		color: inherit;
		text-decoration: none;
	}

	.list a:hover .name {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.name {
		font-size: var(--text-l);
		font-weight: var(--bold);
	}

	.last {
		color: var(--body);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
</style>
