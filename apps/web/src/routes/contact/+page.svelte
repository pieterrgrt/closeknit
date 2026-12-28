<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { contactText } from '#lib/i18n/contact.js';
	import { footerText } from '#lib/i18n/footer.js';
	import { CONTACT } from '#lib/i18n/legal.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(contactText[data.lang]);
	const failed = $derived(form && 'error' in form ? form : null);
	const error = $derived(
		failed?.error === 'invalidEmail'
			? t.invalidEmail
			: failed?.error === 'invalidMessage'
				? t.invalidMessage(LIMITS.contactMessage)
				: failed
					? t.notSent(CONTACT)
					: null
	);
</script>

<AuthScreen lang={data.lang} title={t.title} top>
	<h1>{t.title}</h1>
	{#if form && 'sent' in form}
		<p role="status">{t.sent}</p>
	{:else}
		<p>{t.email}: <a href="mailto:{CONTACT}">{CONTACT}</a></p>
		<form method="POST" action="?lang={data.lang}">
			{#if error}<p id="contact-error" class="error" role="alert">{error}</p>{/if}
			<label for="name">{t.name}</label>
			<input
				id="name"
				name="name"
				class="field"
				autocomplete="name"
				maxlength={LIMITS.contactName}
				value={failed?.typed?.name ?? ''}
			/>
			<label for="email">{t.from}</label>
			<input
				id="email"
				name="email"
				class="field"
				type="email"
				autocomplete="email"
				required
				maxlength="254"
				value={failed?.typed?.email ?? ''}
				aria-invalid={failed?.error === 'invalidEmail' ? 'true' : undefined}
				aria-describedby={failed?.error === 'invalidEmail' ? 'contact-error' : undefined}
			/>
			<label for="message">{t.message}</label>
			<textarea
				id="message"
				name="message"
				class="field"
				rows="8"
				required
				maxlength={LIMITS.contactMessage}
				aria-invalid={failed?.error === 'invalidMessage' ? 'true' : undefined}
				aria-describedby={failed?.error === 'invalidMessage' ? 'contact-error' : undefined}
				value={failed?.typed?.message ?? ''}></textarea>
			<div hidden>
				<label for="website">Website</label>
				<input id="website" name="website" tabindex="-1" autocomplete="off" />
			</div>
			<button type="submit" class="btn btn-primary big">{t.send}</button>
		</form>
		<p class="hint">
			{t.use} <a href={resolve(`/privacy?lang=${data.lang}`)}>{footerText[data.lang].privacy}</a>
		</p>
	{/if}
</AuthScreen>
