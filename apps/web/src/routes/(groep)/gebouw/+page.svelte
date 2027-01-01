<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { buildingText } from '#lib/i18n/building.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(buildingText[data.lang]);
	const problem = $derived(
		!form
			? null
			: form.error === 'tooLong'
				? t.errors.tooLong(t.fields[form.field], LIMITS.buildingText)
				: t.errors[form.error]
	);
</script>

<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>

	{#each data.blocks as { field, text } (field)}
		<section aria-labelledby="building-{field}">
			<h2 id="building-{field}">{t.fields[field]}</h2>
			{#if text}<p class="text">{text}</p>{:else}<p class="hint">{t.empty}</p>{/if}
		</section>
	{/each}
	{#if data.updated}<p class="meta">{t.updated(data.updated)}</p>{/if}

	{#if problem && !data.isAdmin}<p class="error" role="alert">{problem}</p>{/if}
	{#if data.isAdmin}
		<details open={!!problem}>
			<summary>{t.edit}</summary>
			<form method="POST" action="{data.actionQuery}/save">
				{#if problem}<p class="error" role="alert">{problem}</p>{/if}
				<p class="hint">{t.hint}</p>
				{#each data.blocks as { field, text } (field)}
					<div class="input">
						<label for="edit-{field}">{t.fields[field]}</label>
						<textarea
							id="edit-{field}"
							name={field}
							class="field"
							rows="5"
							maxlength={LIMITS.buildingText}
							aria-invalid={form?.field === field ? 'true' : undefined}
							value={form?.typed[field] ?? text}></textarea>
					</div>
				{/each}
				<button type="submit" class="btn btn-primary">{t.save}</button>
			</form>
		</details>
	{/if}
</GroupScreen>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: 4px;
		padding-bottom: 16px;
		border-bottom: var(--hairline);
	}

	h2 {
		font-size: var(--text-l);
	}

	.text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	details[open] summary {
		margin-bottom: 8px;
	}
</style>
