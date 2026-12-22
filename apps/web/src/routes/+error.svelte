<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- An error: a window with nobody home, what happened, and the way back. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { errorText } from '#lib/i18n/error.js';
	import type { Lang } from '#lib/i18n/login.js';

	// Without data (the layout itself failed) the page is in English.
	const lang = $derived((page.data.lang as Lang | undefined) ?? 'en');
	const t = $derived(errorText[lang]);
	const text = $derived(page.status === 404 ? t.missing : t.failed);
</script>

<AuthScreen {lang} title={text}>
	<p class="window">{page.status}</p>
	<h1>{text}</h1>
	<a class="btn big" href={resolve(`/?lang=${lang}`)}>{t.home}</a>
</AuthScreen>

<style>
	.window {
		width: 112px;
		aspect-ratio: 100 / 124;
		display: grid;
		place-items: center;
		border: var(--line);
		background: var(--ink);
		color: var(--paper);
		font-size: 2.5rem;
		font-weight: var(--bold);
		font-variant-numeric: tabular-nums;
	}
</style>
