<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { loginText } from '#lib/i18n/login.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(loginText[data.lang]);
</script>

<AuthScreen lang={data.lang} path="/inloggen/link" title={t.confirmHeading}>
	{#if form?.badLink || !data.token}
		<h1>{t.confirmHeading}</h1>
		<p class="error" role="alert">{t.badLink}</p>
		<a class="btn big" href={resolve(data.lang === 'nl' ? '/inloggen?lang=nl' : '/inloggen')}
			>{t.newLink}</a
		>
	{:else}
		<h1>{t.confirmHeading}</h1>
		<p class="lead">{t.confirmLead}</p>
		<form method="POST">
			<input type="hidden" name="token" value={data.token} />
			<button type="submit" class="btn btn-primary big">{t.confirm}</button>
		</form>
	{/if}
</AuthScreen>
