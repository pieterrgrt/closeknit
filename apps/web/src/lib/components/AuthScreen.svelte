<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The frame around the sign-in and group pages: logo, language switch, one column. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { page } from '$app/state';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import Logo from '#lib/components/Logo.svelte';
	import type { Lang } from '#lib/i18n/login.js';

	let {
		lang,
		title,
		name = 'Closeknit',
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

	/** The same page in another language, keeping the rest of the query (such as the token). */
	function inLang(target: Lang): `?${string}` {
		const query = new SvelteURLSearchParams(page.url.search);
		query.set('lang', target);
		return `?${query}`;
	}
</script>

<svelte:head>
	<title>{title} · {name}</title>
</svelte:head>

<div class="screen">
	<header class="top">
		<span class="brand"><Logo size={28} /><span>{name}</span></span>
		<!-- Only the query changes; the page stays the same. -->
		<!-- eslint-disable svelte/no-navigation-without-resolve -->
		<nav class="lang" aria-label={lang === 'nl' ? 'Taal' : 'Language'}>
			<a href={inLang('nl')} hreflang="nl" aria-current={lang === 'nl' ? 'true' : undefined}>NL</a>
			<a href={inLang('en')} hreflang="en" aria-current={lang === 'en' ? 'true' : undefined}>EN</a>
		</nav>
		<!-- eslint-enable svelte/no-navigation-without-resolve -->
	</header>
	{#if nav}{@render nav()}{/if}
	<main class="content" class:top-aligned={top}>
		{@render children()}
	</main>
</div>

<style>
	.screen {
		min-height: 100svh;
		max-width: 460px;
		margin: 0 auto;
		padding: 20px 22px 28px;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}

	.top {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--accent);
	}

	.brand span {
		color: var(--ink);
		font-size: 1.125rem;
		font-weight: 650;
	}

	.lang {
		display: flex;
		gap: 4px;
	}

	.lang a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 44px;
		min-height: 44px;
		border-radius: 8px;
		color: var(--muted);
		font-size: 0.875rem;
		text-decoration: none;
	}

	.lang a[aria-current] {
		color: var(--ink);
		font-weight: 650;
		background: var(--surface);
	}

	@media print {
		.lang {
			display: none;
		}
	}

	.content {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 24px;
	}

	.top-aligned {
		justify-content: flex-start;
	}

	.content :global(h1) {
		font-size: 2.25rem;
		line-height: 1.05;
		font-weight: 650;
		letter-spacing: -0.02em;
	}

	.content :global(.lead) {
		font-size: 1.0625rem;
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
		font-size: 1.0625rem;
	}

	.content :global(h1),
	.content :global(li),
	.brand span {
		overflow-wrap: anywhere;
	}

	.content :global(h2) {
		font-size: 1.25rem;
		font-weight: 650;
	}

	.content :global(.hint) {
		color: var(--muted);
		font-size: 0.875rem;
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
		min-height: 44px;
	}

	.content :global(.check input) {
		width: 22px;
		height: 22px;
		flex: none;
		accent-color: var(--accent);
	}

	.content :global(.rows) {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.content :global(.rows > li) {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 8px 12px;
		padding: 12px 14px;
		border-radius: 12px;
		background: var(--surface);
	}

	.content :global(.rows .btn-small) {
		min-height: 44px;
	}

	.content :global(summary) {
		min-height: 44px;
		display: flex;
		align-items: center;
		cursor: pointer;
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.content :global(.error) {
		color: var(--ink);
		padding-left: 10px;
		border-left: 3px solid var(--accent);
		font-weight: 600;
	}

	.content :global(.panel) {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 22px;
		border-radius: 14px;
		background: var(--surface);
		border: 1px solid var(--rule);
	}
</style>
