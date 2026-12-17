<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The frame of a page inside a group: its name, the way around, and the way out. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { groupText } from '#lib/i18n/groups.js';
	import type { Lang, LangQuery } from '#lib/i18n/login.js';

	let {
		data,
		title,
		children
	}: {
		data: { lang: Lang; query: LangQuery; groupName: string; isAdmin: boolean; groupsUrl: string };
		title: string;
		children: Snippet;
	} = $props();
	const t = $derived(groupText[data.lang]);
	const here = (path: string) => (page.url.pathname === path ? 'page' : undefined);
	// Also marked on the page of one message.
	const onBoard = $derived(page.url.pathname.startsWith('/prikbord'));
	const inChat = $derived(page.url.pathname.startsWith('/chat'));
</script>

<AuthScreen lang={data.lang} {title} name={data.groupName} top>
	{#snippet nav()}
		<nav aria-label={data.groupName}>
			<!-- resolve() does not know `/(groep)?lang=…`, so the language comes after it. -->
			<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
			<a href={resolve('/(groep)') + data.query} aria-current={here('/')}>{t.navHome}</a>
			<a
				href={resolve(`/(groep)/prikbord${data.query}`)}
				aria-current={here('/prikbord') ?? (onBoard ? 'true' : undefined)}>{t.navBoard}</a
			>
			<a
				href={resolve(`/(groep)/chat${data.query}`)}
				aria-current={here('/chat') ?? (inChat ? 'true' : undefined)}>{t.navChat}</a
			>
			<a href={resolve(`/(groep)/leden${data.query}`)} aria-current={here('/leden')}
				>{t.navMembers}</a
			>
			{#if data.isAdmin}
				<a href={resolve(`/(groep)/uitnodigen${data.query}`)} aria-current={here('/uitnodigen')}
					>{t.navInvite}</a
				>
			{/if}
			<a href={resolve(`/(groep)/meldingen${data.query}`)} aria-current={here('/meldingen')}
				>{t.navReports}</a
			>
		</nav>
	{/snippet}
	{@render children()}
	<!-- The list of groups is on the site, outside this subdomain. -->
	<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
	<a class="out" href={data.groupsUrl}>{t.allGroups}</a>
</AuthScreen>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 4px;
	}

	nav a {
		min-height: 44px;
		padding: 0 14px;
		display: inline-flex;
		align-items: center;
		border-radius: 999px;
		color: var(--body);
		text-decoration: none;
		font-weight: 600;
	}

	nav a[aria-current] {
		background: var(--ink);
		color: var(--paper);
	}

	@media print {
		nav,
		.out {
			display: none;
		}
	}
</style>
