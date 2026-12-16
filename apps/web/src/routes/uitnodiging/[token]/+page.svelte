<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { groupText } from '#lib/i18n/groups.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(groupText[data.lang]);
	const refused = $derived(form && 'values' in form && form.values ? form : null);
</script>

<AuthScreen lang={data.lang} title={t.joinTitle}>
	{#if form && 'joined' in form && form.joined}
		<section class="panel" aria-live="polite">
			{#if form.joined.waiting}
				<h1>{t.joinPending}</h1>
				<p>{t.joinPendingLead(form.joined.name)}</p>
				<a class="btn" href={resolve(`/groepen${data.query}`)}>{t.groupsTitle}</a>
			{:else}
				<h1>{t.joined(form.joined.name)}</h1>
				<!-- A group lives on its own subdomain, so this is a full address. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a class="btn btn-primary big" href={form.joined.url}>{t.openGroup}</a>
			{/if}
		</section>
	{:else if !data.invite || (form && 'gone' in form)}
		<h1>{t.joinTitle}</h1>
		<p class="error" role="alert">{t.badInvite}</p>
	{:else}
		<div>
			<p class="eyebrow">{t.joinTitle}</p>
			<h1>{data.invite.name}</h1>
		</div>
		{#if data.signIn}
			<p class="lead">{t.joinSignIn}</p>
			<a class="btn btn-primary big" href={resolve(data.signIn)}>{t.signIn}</a>
		{:else}
			<form method="POST">
				<div class="input">
					<label for="displayName">{t.yourName}</label>
					<input
						id="displayName"
						name="displayName"
						class="field"
						required
						maxlength={LIMITS.displayName}
						autocomplete="name"
						value={refused?.values.displayName ?? data.displayName ?? ''}
						aria-invalid={refused?.field === 'displayName' ? 'true' : undefined}
						aria-describedby="displayName-hint{refused?.field === 'displayName'
							? ' join-error'
							: ''}"
					/>
					<p id="displayName-hint" class="hint">{t.yourNameHint}</p>
				</div>
				{#if data.invite.subgroups.length}
					<div class="input">
						<label for="floor">{t.yourFloor} <span class="hint">({t.optional})</span></label>
						<select id="floor" name="floor" class="field" value={refused?.values.floor ?? ''}>
							<option value="">{t.noFloor}</option>
							{#each data.invite.subgroups as floor (floor.id)}
								<option value={floor.id}>{floor.name}</option>
							{/each}
						</select>
					</div>
				{/if}
				<div class="input">
					<label for="unit">{t.unit} <span class="hint">({t.optional})</span></label>
					<input
						id="unit"
						name="unit"
						class="field"
						maxlength={LIMITS.unit}
						autocomplete="off"
						value={refused?.values.unit ?? ''}
						aria-invalid={refused?.field === 'unit' ? 'true' : undefined}
						aria-describedby={refused?.field === 'unit' ? 'join-error' : undefined}
					/>
				</div>
				{#if refused}
					<p id="join-error" class="error" role="alert">{t.errors[refused.error]}</p>
				{/if}
				{#if data.invite.requireApproval}<p class="hint">{t.joinApproval}</p>{/if}
				<button type="submit" class="btn btn-primary big"
					>{data.invite.requireApproval ? t.askToJoin : t.join}</button
				>
			</form>
		{/if}
	{/if}
</AuthScreen>
