<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The same page in Dutch or English, keeping the rest of the query (such as the token). -->
<script lang="ts">
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { page } from '$app/state';
	import type { Lang } from '#lib/i18n/login.js';

	let { lang }: { lang: Lang } = $props();

	function inLang(target: Lang): `?${string}` {
		const query = new SvelteURLSearchParams(page.url.search);
		query.set('lang', target);
		return `?${query}`;
	}
</script>

<!-- Only the query changes; the page stays the same. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<nav aria-label={lang === 'nl' ? 'Taal' : 'Language'}>
	<a href={inLang('nl')} hreflang="nl" aria-current={lang === 'nl' ? 'true' : undefined}>NL</a>
	<a href={inLang('en')} hreflang="en" aria-current={lang === 'en' ? 'true' : undefined}>EN</a>
</nav>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	nav {
		display: flex;
	}

	a {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: var(--tap);
		min-height: var(--tap);
		color: var(--muted);
		font-size: var(--text-s);
		text-decoration: none;
	}

	a:hover {
		text-decoration: underline;
	}

	a[aria-current] {
		color: var(--ink);
		font-weight: var(--bold);
		text-decoration: underline;
		text-decoration-thickness: 2px;
	}

	@media print {
		nav {
			display: none;
		}
	}
</style>
