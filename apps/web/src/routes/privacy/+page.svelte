<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { privacyText } from '#lib/i18n/legal.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(privacyText[data.lang]);
</script>

<AuthScreen lang={data.lang} title={t.title} top>
	<h1>{t.title}</h1>
	{#each t.sections as section (section.heading)}
		<section class="part">
			<h2>{section.heading}</h2>
			{#each section.text as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
		</section>
	{/each}
	<p class="hint">{t.updated}</p>
</AuthScreen>

<style>
	section p {
		overflow-wrap: anywhere;
	}
</style>
