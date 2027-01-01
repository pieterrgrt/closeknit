<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import {
		legalLang,
		notInFrench,
		notInGerman,
		notInItalian,
		notInSpanish,
		privacyText
	} from '#lib/i18n/legal.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const textLang = $derived(legalLang(data.lang));
	const notInLegal = {
		de: notInGerman,
		fr: notInFrench,
		es: notInSpanish,
		it: notInItalian
	};
	const t = $derived(privacyText[textLang]);
</script>

<AuthScreen lang={data.lang} title={t.title} top>
	{#if data.lang !== 'nl' && data.lang !== 'en'}<p class="hint">{notInLegal[data.lang]}</p>{/if}
	<h1 lang={textLang}>{t.title}</h1>
	{#each t.sections as section (section.heading)}
		<section class="part" lang={textLang}>
			<h2>{section.heading}</h2>
			{#each section.text as paragraph (paragraph)}
				<p>{paragraph}</p>
			{/each}
		</section>
	{/each}
	<p class="hint" lang={textLang}>{t.updated}</p>
</AuthScreen>

<style>
	section p {
		overflow-wrap: anywhere;
	}
</style>
