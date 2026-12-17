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
	const langQuery = $derived(data.lang === 'nl' ? '?lang=nl' : '');
</script>

<AuthScreen lang={data.lang} path="/inloggen" title={t.title}>
	{#if data.email}
		<h1>{t.signedInHeading}</h1>
		<p class="lead">{t.signedInAs} <strong>{data.email}</strong></p>
		<form method="POST" action="/uitloggen{langQuery}">
			<button type="submit" class="btn big">{t.signOut}</button>
		</form>
	{:else if form?.sent}
		<section class="panel" aria-live="polite">
			<h1>{t.sentHeading}</h1>
			<p>{t.sent(form.sent)}</p>
			<a class="btn" href={resolve(`/inloggen${langQuery}`)}>{t.otherAddress}</a>
		</section>
	{:else}
		<h1>{t.heading}</h1>
		<p class="lead">{t.lead}</p>
		<form method="POST">
			<label for="email">{t.emailLabel}</label>
			<input
				id="email"
				name="email"
				class="field"
				type="email"
				autocomplete="email"
				required
				value={form && 'email' in form ? form.email : ''}
				aria-invalid={form && 'error' in form ? 'true' : undefined}
				aria-describedby={form && 'error' in form ? 'email-error' : undefined}
			/>
			{#if form && 'error' in form && form.error}
				<p id="email-error" class="error" role="alert">{t[form.error]}</p>
			{/if}
			<button type="submit" class="btn btn-primary big">{t.send}</button>
		</form>
	{/if}
</AuthScreen>
