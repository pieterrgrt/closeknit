<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Deciding on a report or notice: delete or keep, with reasons. -->
<script lang="ts">
	import { LIMITS } from '#lib/group-input.js';
	import type { Lang } from '#lib/i18n/login.js';
	import { reportText } from '#lib/i18n/reports.js';

	let {
		lang,
		action,
		id,
		what = null,
		hint,
		error = null,
		typed = ''
	}: {
		lang: Lang;
		action: string;
		id: string;
		/** Which of the two, on a page that has both. */
		what?: 'notice' | 'report' | null;
		hint: string;
		error?: keyof (typeof reportText)['nl']['errors'] | null;
		typed?: string;
	} = $props();
	const t = $derived(reportText[lang]);
</script>

<form method="POST" {action}>
	<input type="hidden" name="id" value={id} />
	{#if what}<input type="hidden" name="what" value={what} />{/if}
	{#if error}<p class="error" role="alert">{t.errors[error]}</p>{/if}
	<fieldset>
		<legend>{t.decision}</legend>
		<label class="check">
			<input type="radio" name="decision" value="removed" required />
			<span>{t.remove}</span>
		</label>
		<label class="check">
			<input type="radio" name="decision" value="kept" required />
			<span>{t.keep}</span>
		</label>
	</fieldset>
	<p class="hint">{t.removeWarning}</p>
	<div class="input">
		<label for="reason-{id}">{t.decisionReason}</label>
		<textarea
			id="reason-{id}"
			name="reason"
			class="field"
			rows="3"
			required
			maxlength={LIMITS.decisionReason}
			aria-describedby="reason-hint-{id}"
			value={typed}></textarea>
		<p id="reason-hint-{id}" class="hint">{hint}</p>
	</div>
	<button type="submit" class="btn btn-primary">{t.decide}</button>
</form>

<style>
	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		display: flex;
		flex-direction: column;
	}

	legend {
		font-weight: 600;
		margin-bottom: 4px;
	}

	.check {
		font-weight: 400;
	}
</style>
