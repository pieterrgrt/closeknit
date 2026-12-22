<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { groupText } from '#lib/i18n/groups.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(groupText[data.lang]);
</script>

<AuthScreen lang={data.lang} title={t.groupsTitle} top>
	<h1>{t.groupsTitle}</h1>
	{#if data.groups.length}
		<ul class="rows">
			{#each data.groups as group (group.slug)}
				<li>
					{#if group.waiting}
						<strong>{group.name}</strong>
						<span class="tag">{t.waiting}</span>
					{:else}
						<!-- A group lives on its own subdomain, so this is a full address. -->
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a class="group" href={group.url}>{group.name}</a>
					{/if}
				</li>
			{/each}
		</ul>
	{:else}
		<p class="lead">{t.noGroups}</p>
	{/if}
	<a class="btn big" href={resolve(`/groepen/nieuw${data.query}`)}>{t.newGroup}</a>
	<a href={resolve(`/inloggen${data.query}`)}>{t.account}</a>
</AuthScreen>

<style>
	.group {
		flex: 1;
		min-height: var(--tap);
		display: flex;
		align-items: center;
		font-weight: var(--bold);
	}
</style>
