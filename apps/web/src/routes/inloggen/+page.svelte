<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import { invalidateAll } from '$app/navigation';
	import { startAuthentication, startRegistration } from '@simplewebauthn/browser';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { loginText } from '#lib/i18n/login.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(loginText[data.lang]);
	const langQuery = $derived(data.lang === 'nl' ? '?lang=nl' : '');
	const actionQuery = $derived(langQuery ? `${langQuery}&` : '?');

	// Passkey buttons only where the browser supports them (and only after JavaScript runs).
	let canPasskey = $state(false);
	let busy = $state(false);
	let message = $state<{ text: string; error: boolean } | null>(null);
	onMount(() => {
		canPasskey = typeof window.PublicKeyCredential === 'function';
	});

	const dateFormat = $derived(
		new Intl.DateTimeFormat(data.lang === 'nl' ? 'nl-NL' : 'en-GB', { dateStyle: 'medium' })
	);
	const day = (date: Date | null) => (date ? dateFormat.format(new Date(date)) : null);

	async function post(path: string, body?: unknown): Promise<Response> {
		return fetch(path, {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: body === undefined ? undefined : JSON.stringify(body)
		});
	}

	async function signInWithPasskey() {
		busy = true;
		message = null;
		try {
			const options = await post('/passkey/inloggen/opties');
			if (!options.ok) throw new Error();
			const response = await startAuthentication({ optionsJSON: await options.json() });
			const result = await post('/passkey/inloggen', response);
			if (!result.ok) throw new Error();
			await invalidateAll();
		} catch {
			message = { text: t.passkeyFailed, error: true };
		} finally {
			busy = false;
		}
	}

	async function addPasskey() {
		busy = true;
		message = null;
		try {
			const options = await post('/passkey/registratie/opties');
			if (!options.ok) throw new Error();
			const response = await startRegistration({ optionsJSON: await options.json() });
			const result = await post('/passkey/registratie', response);
			if (!result.ok) throw new Error();
			await invalidateAll();
			message = { text: t.passkeyAdded, error: false };
		} catch {
			message = { text: t.passkeyAddFailed, error: true };
		} finally {
			busy = false;
		}
	}
</script>

<AuthScreen lang={data.lang} title={t.title} top={Boolean(data.email)}>
	{#if form && 'deleted' in form}
		<section class="panel" role="status">
			<h1>{t.deletedHeading}</h1>
			<p>{t.deletedLead}</p>
			<a class="btn" href={resolve(`/${langQuery}`)}>{t.toHome}</a>
		</section>
	{:else if data.email}
		<h1>{t.signedInHeading}</h1>
		<p class="lead">{t.signedInAs} <strong>{data.email}</strong></p>

		<a class="btn btn-primary big" href={resolve(`/groepen${langQuery}`)}>{t.yourGroups}</a>

		<section class="part" aria-labelledby="profile-heading">
			<h2 id="profile-heading">{t.profileHeading}</h2>
			<form method="POST" action="{actionQuery}/changeName">
				<label for="display-name">{t.displayNameLabel}</label>
				<input
					id="display-name"
					name="displayName"
					class="field"
					type="text"
					autocomplete="name"
					required
					maxlength={LIMITS.displayName}
					value={(form && 'displayName' in form ? form.displayName : data.displayName) ?? ''}
					aria-invalid={form && 'nameError' in form ? 'true' : undefined}
					aria-describedby={form && 'nameError' in form ? 'display-name-error' : undefined}
				/>
				{#if form && 'nameError' in form && form.nameError}
					<p id="display-name-error" class="error" role="alert">{t[form.nameError]}</p>
				{/if}
				<button type="submit" class="btn big">{t.saveName}</button>
			</form>
			{#if form && 'nameSaved' in form}
				<p class="hint" role="status">{t.nameSaved}</p>
			{/if}
		</section>

		<section class="part" aria-labelledby="passkeys-heading">
			<h2 id="passkeys-heading">{t.passkeysHeading}</h2>
			<p>{t.passkeysLead}</p>
			{#if data.passkeys.length}
				<ul class="rows">
					{#each data.passkeys as passkey (passkey.id)}
						<li>
							<div>
								<strong>{passkey.name}</strong>
								<span class="meta"
									>{t.passkeyMeta(day(passkey.createdAt)!, day(passkey.lastUsedAt))}</span
								>
							</div>
							<form method="POST" action="/passkey/verwijderen{langQuery}">
								<input type="hidden" name="id" value={passkey.id} />
								<button
									type="submit"
									class="btn btn-small"
									aria-label={t.passkeyDeleteLabel(passkey.name)}>{t.passkeyDelete}</button
								>
							</form>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="meta">{t.passkeysNone}</p>
			{/if}
			{#if canPasskey}
				<button type="button" class="btn big" disabled={busy} onclick={addPasskey}
					>{t.passkeyAdd}</button
				>
			{/if}
			{#if message}
				<p class={message.error ? 'error' : 'meta'} role={message.error ? 'alert' : 'status'}>
					{message.text}
				</p>
			{/if}
		</section>

		<section class="part" aria-labelledby="data-heading">
			<h2 id="data-heading">{t.dataHeading}</h2>
			<p class="hint">{t.dataLead}</p>
			<a class="btn big" data-sveltekit-reload href={resolve(`/inloggen/export${langQuery}`)}>
				{t.downloadData}
			</a>
		</section>

		<section class="part" aria-labelledby="other-sessions-heading">
			<h2 id="other-sessions-heading">{t.otherSessionsHeading}</h2>
			<p class="hint">{t.otherSessionsLead}</p>
			<form method="POST" action="{actionQuery}/signOutElsewhere">
				<button type="submit" class="btn big">{t.signOutElsewhere}</button>
			</form>
			{#if form && 'signedOutElsewhere' in form}
				<p class="hint" role="status">{t.signedOutElsewhere}</p>
			{/if}
		</section>

		<form method="POST" action="/uitloggen{langQuery}">
			<button type="submit" class="btn big">{t.signOut}</button>
		</form>

		<section class="part" aria-labelledby="delete-heading">
			<h2 id="delete-heading">{t.deleteHeading}</h2>
			{#if data.owned.length}
				<p>{t.deleteOwner}</p>
				<ul class="rows">
					{#each data.owned as group (group.url)}
						<li>
							<strong>{group.name}</strong>
							<span class="links">
								<!-- The group is on its own subdomain. -->
								<!-- eslint-disable svelte/no-navigation-without-resolve -->
								<a href={group.url} aria-label={t.deleteTransferLabel(group.name)}
									>{t.deleteTransfer}</a
								>
								<a href="{group.url}#delete-group" aria-label={t.deleteGroupLabel(group.name)}
									>{t.deleteGroup}</a
								>
								<!-- eslint-enable svelte/no-navigation-without-resolve -->
							</span>
						</li>
					{/each}
				</ul>
			{:else}
				<p>{t.deleteLead}</p>
				<a data-sveltekit-reload href={resolve(`/inloggen/export${langQuery}`)}
					>{t.deleteDownload}</a
				>
				<form method="POST" action="{actionQuery}/deleteAccount">
					<label class="check">
						<input
							type="checkbox"
							name="understood"
							value="yes"
							required
							aria-describedby={form && 'deleteError' in form ? 'delete-error' : undefined}
						/>
						{t.deleteConfirm}
					</label>
					{#if form && 'deleteError' in form && form.deleteError}
						<p id="delete-error" class="error" role="alert">{t[form.deleteError]}</p>
					{/if}
					<button type="submit" class="btn big">{t.deleteAccount}</button>
				</form>
			{/if}
		</section>
	{:else if form?.sent}
		<section class="panel" aria-live="polite">
			<h1>{t.sentHeading}</h1>
			<p>{t.sent(form.sent)}</p>
			<a class="btn" href={resolve(`/inloggen${langQuery}`)}>{t.otherAddress}</a>
		</section>
	{:else}
		<h1>{t.heading}</h1>
		<p class="lead">{t.lead}</p>
		<form
			method="POST"
			action="{actionQuery}/requestLink{data.next ? `&next=${encodeURIComponent(data.next)}` : ''}"
		>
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
		<p class="hint">
			{t.privacyNote}
			<a href={resolve(`/privacy?lang=${data.lang}`)}>{t.privacyLink}</a>
		</p>
		{#if canPasskey}
			<p class="or">{t.passkeyOr}</p>
			<button type="button" class="btn big" disabled={busy} onclick={signInWithPasskey}
				>{t.passkeySignIn}</button
			>
			{#if message}
				<p class="error" role="alert">{message.text}</p>
			{/if}
		{/if}
	{/if}
</AuthScreen>

<style>
	li div {
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: 2px;
		min-width: 0;
	}

	.links {
		display: flex;
		flex-wrap: wrap;
		gap: 0 16px;
	}

	.links a {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
	}

	.or {
		text-align: center;
		color: var(--muted);
	}
</style>
