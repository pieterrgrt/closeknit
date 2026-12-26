<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- An owner or admin deletes something of someone else, with reasons: folded away until opened. -->
<script lang="ts">
	import { LIMITS } from '#lib/group-input.js';
	import type { Lang } from '#lib/i18n/login.js';
	import { reportText } from '#lib/i18n/reports.js';

	let {
		lang,
		action,
		label,
		id,
		warning = null,
		failed = null
	}: {
		lang: Lang;
		/** The `action` of the form, with `?lang=` kept. */
		action: string;
		/** Says what is deleted, for screen readers. */
		label: string;
		/** Of the message, reply or chat message. */
		id: string;
		/** What else goes with it, instead of only that it is for good. */
		warning?: string | null;
		/** The result of the last try, of any form on the page. */
		failed?: { removeError?: 'decisionReason'; target?: string; removeTyped?: string } | null;
	} = $props();
	const t = $derived(reportText[lang]);
	const mine = $derived(failed?.removeError && failed.target === id ? failed : null);
</script>

<details open={!!mine}>
	<summary aria-label={label}>{t.remove}</summary>
	<form method="POST" {action}>
		<input type="hidden" name="id" value={id} />
		<p>{warning ?? t.removeForGood}</p>
		{#if mine?.removeError}<p class="error" role="alert">{t.errors[mine.removeError]}</p>{/if}
		<div class="input">
			<label for="remove-reason-{id}">{t.decisionReason}</label>
			<textarea
				id="remove-reason-{id}"
				name="reason"
				class="field"
				rows="3"
				required
				maxlength={LIMITS.decisionReason}
				aria-describedby="remove-hint-{id}"
				value={mine?.removeTyped ?? ''}></textarea>
			<p id="remove-hint-{id}" class="hint">{t.removeHint}</p>
		</div>
		<button type="submit" class="btn">{t.remove}</button>
	</form>
</details>

<style>
	summary {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		color: var(--muted);
		font-size: var(--text-s);
		text-decoration: underline;
		text-underline-offset: 3px;
		cursor: pointer;
	}

	form {
		margin-top: 8px;
	}
</style>
