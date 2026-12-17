<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The frame around the sign-in pages: logo, language switch, one column. -->
<script lang="ts">
	import type { Snippet } from 'svelte';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import Logo from '#lib/components/Logo.svelte';
	import type { Lang } from '#lib/i18n/login.js';

	let {
		lang,
		path,
		title,
		children
	}: { lang: Lang; path: '/inloggen' | '/inloggen/link'; title: string; children: Snippet } =
		$props();

	/** The same page in another language, keeping the rest of the query (such as the token). */
	function inLang(target: Lang): `?${string}` {
		const query = new SvelteURLSearchParams(page.url.search);
		query.set('lang', target);
		return `?${query}`;
	}
</script>

<svelte:head>
	<title>{title} · Closeknit</title>
</svelte:head>

<div class="screen">
	<header class="top">
		<span class="brand"><Logo size={28} /><span>Closeknit</span></span>
		<nav class="lang" aria-label={lang === 'nl' ? 'Taal' : 'Language'}>
			<a
				href={resolve(`${path}${inLang('nl')}`)}
				hreflang="nl"
				aria-current={lang === 'nl' ? 'true' : undefined}>NL</a
			>
			<a
				href={resolve(`${path}${inLang('en')}`)}
				hreflang="en"
				aria-current={lang === 'en' ? 'true' : undefined}>EN</a
			>
		</nav>
	</header>
	<main class="content">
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

	.content {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 24px;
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
