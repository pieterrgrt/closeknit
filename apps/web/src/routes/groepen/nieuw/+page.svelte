<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { LIMITS, slugify } from '#lib/group-input.js';
	import { groupText } from '#lib/i18n/groups.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(groupText[data.lang]);

	// The address follows the name until someone types an address of their own.
	// svelte-ignore state_referenced_locally
	let name = $state(form?.values.name ?? '');
	// svelte-ignore state_referenced_locally
	let ownSlug = $state<string | null>(form?.values.slug || null);
	const slug = $derived(ownSlug ?? slugify(name));

	const invalid = (field: string) => (form?.field === field ? 'true' : undefined);
	const describedBy = (field: string, hint?: string) =>
		[form?.field === field ? `${field}-error` : '', hint ?? ''].filter(Boolean).join(' ') ||
		undefined;
</script>

{#snippet problem(field: string)}
	{#if form?.field === field}
		<p id="{field}-error" class="error" role="alert">{t.errors[form.error]}</p>
	{/if}
{/snippet}

<AuthScreen lang={data.lang} title={t.newGroup} top>
	<h1>{t.newGroup}</h1>
	<form method="POST">
		<div class="input">
			<label for="name">{t.groupName}</label>
			<input
				id="name"
				name="name"
				class="field"
				required
				maxlength={LIMITS.name}
				autocomplete="off"
				bind:value={name}
				aria-invalid={invalid('name')}
				aria-describedby={describedBy('name')}
			/>
			{@render problem('name')}
		</div>

		<div class="input">
			<label for="slug">{t.address}</label>
			<div class="address">
				<input
					id="slug"
					name="slug"
					class="field"
					maxlength="40"
					autocomplete="off"
					autocapitalize="none"
					spellcheck="false"
					value={slug}
					oninput={(event) => (ownSlug = event.currentTarget.value || null)}
					aria-invalid={invalid('slug')}
					aria-describedby={describedBy('slug', 'slug-hint')}
				/>
				<span>.{data.host}</span>
			</div>
			<p id="slug-hint" class="hint">{t.addressHint}</p>
			{@render problem('slug')}
		</div>

		<div class="input">
			<label for="type">{t.type}</label>
			<select id="type" name="type" class="field" value={form?.values.type ?? 'building'}>
				{#each Object.entries(t.types) as [value, label] (value)}
					<option {value}>{label}</option>
				{/each}
			</select>
		</div>

		<div class="input">
			<label for="floors">{t.floors} <span class="hint">({t.optional})</span></label>
			<textarea
				id="floors"
				name="floors"
				class="field"
				rows="4"
				value={form?.values.floors ?? ''}
				aria-invalid={invalid('floors')}
				aria-describedby={describedBy('floors', 'floors-hint')}></textarea>
			<p id="floors-hint" class="hint">{t.floorsHint}</p>
			{@render problem('floors')}
		</div>

		<label class="check">
			<input
				type="checkbox"
				name="requireApproval"
				checked={form ? form.values.requireApproval : true}
			/>
			{t.requireApproval}
		</label>

		<div class="input">
			<label for="displayName">{t.yourName}</label>
			<input
				id="displayName"
				name="displayName"
				class="field"
				required
				maxlength={LIMITS.displayName}
				autocomplete="name"
				value={form?.values.displayName ?? data.displayName ?? ''}
				aria-invalid={invalid('displayName')}
				aria-describedby={describedBy('displayName', 'displayName-hint')}
			/>
			<p id="displayName-hint" class="hint">{t.yourNameHint}</p>
			{@render problem('displayName')}
		</div>

		<p class="hint">
			{t.termsHint}
			<a href={resolve(`/voorwaarden?lang=${data.lang}`)} target="_blank">{t.termsLink}</a>.
		</p>

		<button type="submit" class="btn btn-primary big">{t.create}</button>
	</form>
</AuthScreen>

<style>
	.address {
		display: flex;
		align-items: center;
		gap: 8px;
	}

	.address input {
		flex: 1;
		min-width: 0;
	}
</style>
