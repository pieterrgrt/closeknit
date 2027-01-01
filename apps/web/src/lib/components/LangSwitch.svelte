<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The same page in another language, keeping the rest of the query (such as the token). -->
<script lang="ts">
	import { SvelteURLSearchParams } from 'svelte/reactivity';
	import { page } from '$app/state';
	import { langs, type Lang } from '#lib/i18n/login.js';

	let { lang }: { lang: Lang } = $props();

	const label = {
		nl: 'Taal',
		en: 'Language',
		de: 'Sprache',
		fr: 'Langue',
		es: 'Idioma',
		it: 'Lingua'
	} satisfies Record<Lang, string>;

	function inLang(target: Lang): `?${string}` {
		const query = new SvelteURLSearchParams(page.url.search);
		query.set('lang', target);
		return `?${query}`;
	}
</script>

<!-- Only the query changes; the page stays the same. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<nav aria-label={label[lang]}>
	{#each langs as code (code)}
		<a
			href={inLang(code)}
			lang={code}
			hreflang={code}
			aria-current={lang === code ? 'true' : undefined}>{code.toUpperCase()}</a
		>
	{/each}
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
