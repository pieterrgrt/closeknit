<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import '@fontsource-variable/archivo/wdth.css';
	import '#lib/styles/app.css';
	import { page } from '$app/state';
	import { homeText } from '#lib/i18n/home.js';
	import type { Lang } from '#lib/i18n/login.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
	// Without data (the layout itself failed) the page is in English.
	const lang = $derived((page.data.lang as Lang | undefined) ?? 'en');
	const description = $derived(homeText[lang].description);

	// The server sets lang on <html>; a client-side language switch updates it too.
	$effect(() => {
		document.documentElement.lang = lang;
	});
</script>

<svelte:head>
	<meta name="description" content={description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Closeknit" />
	<meta property="og:description" content={description} />
	<meta property="og:image" content="{page.url.origin}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

{@render children()}
