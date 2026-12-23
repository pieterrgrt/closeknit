<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Reporting a message or a reply: folded away until someone opens it. -->
<script lang="ts">
	import type { ReportReason } from '@closeknit/db';
	import { LIMITS } from '#lib/group-input.js';
	import type { Lang } from '#lib/i18n/login.js';
	import { reportText } from '#lib/i18n/reports.js';

	let {
		lang,
		action,
		label,
		subjectId = null,
		note = null,
		error = null,
		sent = false
	}: {
		lang: Lang;
		/** The `action` of the form, with `?lang=` kept. */
		action: string;
		/** Says what is reported, for screen readers. */
		label: string;
		/** The reply or chat message; null for the message the page is about. */
		subjectId?: string | null;
		/** What else to know before reporting. */
		note?: string | null;
		/** An error for this form, from the last try. */
		error?: keyof (typeof reportText)['nl']['errors'] | null;
		sent?: boolean;
	} = $props();
	const t = $derived(reportText[lang]);
	const key = $derived(subjectId ?? 'post');
	const reasons = $derived(Object.entries(t.reasons) as [ReportReason, string][]);
</script>

{#if sent}
	<p class="hint" role="status">{t.sent}</p>
{:else}
	<details class="report" open={!!error}>
		<summary aria-label={label}>{t.report}</summary>
		<form method="POST" {action}>
			<input type="hidden" name="subject" value={subjectId ?? ''} />
			<p class="hint">{t.reportLead}{note ? ` ${note}` : ''}</p>
			{#if error}<p class="error" role="alert">{t.errors[error]}</p>{/if}
			<fieldset>
				<legend>{t.why}</legend>
				{#each reasons as [reason, text] (reason)}
					<label class="check">
						<input type="radio" name="reason" value={reason} required />
						<span>{text}</span>
					</label>
				{/each}
			</fieldset>
			<div class="input">
				<label for="explanation-{key}">{t.explanation}</label>
				<textarea
					id="explanation-{key}"
					name="explanation"
					class="field"
					rows="3"
					maxlength={LIMITS.reportExplanation}
					aria-describedby="explanation-hint-{key}"></textarea>
				<p id="explanation-hint-{key}" class="hint">{t.explanationHint}</p>
			</div>
			<button type="submit" class="btn">{t.send}</button>
		</form>
	</details>
{/if}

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
