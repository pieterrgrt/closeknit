<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { CONTACT, impressumGerman, impressumTranslation } from '#lib/i18n/legal.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const t = $derived(data.lang === 'de' ? null : impressumTranslation[data.lang]);
</script>

{#snippet notice(n: typeof impressumGerman)}
	<p>{n.intro}</p>
	<address>
		{#each n.address as line (line)}
			{line}<br />
		{/each}
	</address>
	<p>
		{n.contact}: <a href="mailto:{CONTACT}">{CONTACT}</a>,
		<a href={resolve(`/contact?lang=${data.lang}`)}>{n.form}</a>
	</p>
	<p>{n.dsa}: <a href="mailto:{CONTACT}">{CONTACT}</a>. {n.languages}</p>
{/snippet}

<AuthScreen lang={data.lang} title="Impressum" top>
	<section class="part" lang="de">
		<h1>Impressum</h1>
		{@render notice(impressumGerman)}
	</section>
	{#if t}
		<section class="part">
			<h2>{t.heading}</h2>
			<p class="hint">{t.note}</p>
			{@render notice(t)}
		</section>
	{/if}
</AuthScreen>

<style>
	address {
		font-style: normal;
	}

	p {
		overflow-wrap: anywhere;
	}
</style>
