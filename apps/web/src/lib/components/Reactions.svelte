<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- A thumb and a heart under a message: a form per button, so it works without JavaScript. -->
<script lang="ts">
	import { enhance } from '$app/forms';
	import type { Reactions } from '@closeknit/db';
	import Icon from '#lib/components/Icon.svelte';
	import { reactionText } from '#lib/i18n/reactions.js';
	import type { Lang } from '#lib/i18n/login.js';

	interface Props {
		lang: Lang;
		/** Where the forms go: the page's `react` action, with its query. */
		action: string;
		id: string;
		reactions: Reactions;
		error?: 'tooFast' | 'notAllowed' | null;
	}

	let { lang, action, id, reactions, error = null }: Props = $props();
	const t = $derived(reactionText[lang]);
	const kinds = ['thumb', 'heart'] as const;
</script>

<div class="reactions" role="group" aria-label={t.group}>
	{#each kinds as kind (kind)}
		{@const mine = reactions.mine[kind]}
		<form method="POST" {action} use:enhance>
			<input type="hidden" name="id" value={id} />
			<input type="hidden" name="kind" value={kind} />
			<input type="hidden" name="on" value={mine ? 'false' : 'true'} />
			<button
				type="submit"
				class="react"
				aria-pressed={mine}
				aria-label={t.label(t[kind], reactions.counts[kind], mine)}
			>
				<Icon name={kind} size={18} />
				<span aria-hidden="true">{reactions.counts[kind]}</span>
				{#if mine}<Icon name="check" size={14} />{/if}
			</button>
		</form>
	{/each}
	{#if error}<p class="error" role="alert">{t.errors[error]}</p>{/if}
</div>

<style>
	.reactions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.react {
		min-height: var(--tap);
		min-width: var(--tap);
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: 6px;
		padding: 0 12px;
		border: 1px solid var(--ink);
		background: var(--surface);
		color: var(--ink);
		font: inherit;
		cursor: pointer;
	}

	/* Not by colour alone: a thick border and a tick. */
	.react[aria-pressed='true'] {
		border: var(--line);
		background: var(--soft);
		font-weight: 700;
	}
</style>
