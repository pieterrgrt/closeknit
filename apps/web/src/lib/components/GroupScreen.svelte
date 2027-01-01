<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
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
		data: {
			lang: Lang;
			query: LangQuery;
			groupName: string;
			isAdmin: boolean;
			groupsUrl: string;
			unseen?: { board: number; chat: number; calendar: number };
		};
		title: string;
		children: Snippet;
	} = $props();
	const t = $derived(groupText[data.lang]);
	const here = (path: string) => (page.url.pathname === path ? 'page' : undefined);
	// Also marked on the page of one message.
	const onBoard = $derived(page.url.pathname.startsWith('/prikbord'));
	const inChat = $derived(page.url.pathname.startsWith('/chat'));
	const inCalendar = $derived(page.url.pathname.startsWith('/agenda'));
	const inLending = $derived(page.url.pathname.startsWith('/uitleen'));
</script>

<!-- A number in a frame, never colour alone; the name says what it counts. -->
{#snippet count(n: number, label: (n: number) => string)}
	{#if n > 0}
		<span class="new" role="img" aria-label={label(n)}>{t.newCount(n)}</span>
	{/if}
{/snippet}

<AuthScreen lang={data.lang} {title} name={data.groupName} top>
	{#snippet nav()}
		<nav aria-label={data.groupName}>
			<a href={resolve(`/${data.query}`)} aria-current={here('/')}>{t.navHome}</a>
			<a
				href={resolve(`/(groep)/prikbord${data.query}`)}
				aria-current={here('/prikbord') ?? (onBoard ? 'true' : undefined)}
				>{t.navBoard}{@render count(data.unseen?.board ?? 0, t.newBoardLabel)}</a
			>
			<a
				href={resolve(`/(groep)/chat${data.query}`)}
				aria-current={here('/chat') ?? (inChat ? 'true' : undefined)}
				>{t.navChat}{@render count(data.unseen?.chat ?? 0, t.newChatLabel)}</a
			>
			<a
				href={resolve(`/(groep)/agenda${data.query}`)}
				aria-current={here('/agenda') ?? (inCalendar ? 'true' : undefined)}
				>{t.navEvents}{@render count(data.unseen?.calendar ?? 0, t.newEventsLabel)}</a
			>
			<a href={resolve(`/(groep)/peilingen${data.query}`)} aria-current={here('/peilingen')}
				>{t.navPolls}</a
			>
			<a
				href={resolve(`/(groep)/uitleen${data.query}`)}
				aria-current={here('/uitleen') ?? (inLending ? 'true' : undefined)}>{t.navItems}</a
			>
			<a href={resolve(`/(groep)/gebouw${data.query}`)} aria-current={here('/gebouw')}
				>{t.navBuilding}</a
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
	/* Panes that share their frames; a short last row is stretched. */
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 2px;
		border: var(--line);
		background: var(--ink);
	}

	nav a {
		flex: 1 1 30%;
		min-height: var(--tap);
		padding: 0 8px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: var(--surface);
		color: var(--ink);
		font-weight: 600;
		text-align: center;
		text-decoration: none;
	}

	.new {
		margin-inline-start: 6px;
		min-width: 1.5em;
		padding: 0 4px;
		border: var(--line);
		background: var(--surface);
		color: var(--ink);
		font-size: 0.8em;
		line-height: 1.5;
		text-align: center;
	}

	nav a:hover {
		text-decoration: underline;
	}

	nav a:focus-visible {
		outline-offset: -5px;
	}

	nav a[aria-current] {
		background: var(--accent);
		color: var(--on-accent);
	}

	@media (min-width: 640px) {
		nav a {
			flex-basis: auto;
		}
	}

	@media print {
		nav,
		.out {
			display: none;
		}
	}
</style>
