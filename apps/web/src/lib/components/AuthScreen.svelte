<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The frame around the sign-in and group pages: logo, language switch, one column. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import LangSwitch from '#lib/components/LangSwitch.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import type { Lang } from '#lib/i18n/login.js';

	let {
		lang,
		title,
		name = 'Pantoffel',
		nav,
		top = false,
		children
	}: {
		lang: Lang;
		title: string;
		/** What stands next to the logo: the group, on a group's own pages. */
		name?: string;
		nav?: Snippet;
		/** Start at the top instead of centring, for longer pages. */
		top?: boolean;
		children: Snippet;
	} = $props();
</script>

<svelte:head>
	<title>{title} · {name}</title>
</svelte:head>

<div class="screen" class:wide={top}>
	<header class="top">
		<span class="brand"><Logo size={28} /><span>{name}</span></span>
		<LangSwitch {lang} />
	</header>
	{#if nav}{@render nav()}{/if}
	<main class="content" class:top-aligned={top}>
		{@render children()}
	</main>
	<SiteFooter {lang} />
</div>

<style>
	.screen {
		min-height: 100svh;
		max-width: 460px;
		margin: 0 auto;
		padding: 12px 20px 20px;
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.wide {
		max-width: 680px;
	}

	/* The languages go to a second line when they leave no room for the name. */
	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 0 12px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		min-width: 0;
		font-size: var(--text-l);
		font-weight: var(--bold);
		line-height: 1.2;
		overflow-wrap: anywhere;
	}

	.brand span {
		min-width: 0;
	}

	.content {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 24px;
		padding-bottom: 24px;
	}

	.top-aligned {
		justify-content: flex-start;
	}

	.content :global(.lead) {
		font-size: var(--text-l);
		color: var(--body);
	}

	.content :global(form) {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.content :global(label) {
		font-weight: 600;
	}

	.content :global(.big) {
		min-height: 52px;
		font-size: var(--text-l);
	}

	.content :global(li) {
		overflow-wrap: anywhere;
	}

	.content :global(.hint) {
		color: var(--muted);
		font-size: var(--text-s);
	}

	.content :global(.part) {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.content :global(.input) {
		display: flex;
		flex-direction: column;
		gap: 6px;
	}

	.content :global(.check) {
		display: flex;
		align-items: center;
		gap: 12px;
		min-height: var(--tap);
	}

	.content :global(.check input) {
		width: 22px;
		height: 22px;
		flex: none;
	}

	/* Rows in one frame, divided like the floors of a building. */
	.content :global(.rows) {
		list-style: none;
		margin: 0;
		padding: 0;
		border: var(--line);
		background: var(--surface);
	}

	.content :global(.rows > li) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 12px;
		padding: 12px 14px;
	}

	.content :global(.rows > li + li) {
		border-top: var(--line);
	}

	.content :global(summary) {
		min-height: var(--tap);
		display: flex;
		align-items: center;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.content :global(.error) {
		padding: 10px 14px;
		border: 2px solid var(--alert);
		background: var(--surface);
		color: var(--alert);
		font-weight: 600;
	}

	.content :global(.panel) {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
		padding: 22px 20px;
		border: var(--line);
		background: var(--surface);
	}

	.content :global(.panel > .input) {
		width: 100%;
	}
</style>
