<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { CONTACT } from '#lib/i18n/legal.js';
	import { noticeText } from '#lib/i18n/notices.js';
	import { footerText } from '#lib/i18n/footer.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(noticeText[data.lang]);
	const failed = $derived(form && 'error' in form && form.error ? form : null);
	const typed = $derived(failed?.typed);
	const error = $derived(
		failed ? (failed.error === 'tooMany' ? t.tooMany(CONTACT) : t.errors[failed.error]) : null
	);
	const reasons = $derived(Object.entries(t.reasons));
	/** Points a field at the error, if it is about that field. */
	const wrong = (field: string, hint?: string) => {
		const bad = failed?.error === field;
		return {
			'aria-invalid': bad ? ('true' as const) : undefined,
			'aria-describedby': [bad && 'notice-error', hint].filter(Boolean).join(' ') || undefined
		};
	};
</script>

<AuthScreen lang={data.lang} title={t.title} top>
	<h1>{t.title}</h1>
	{#if form && 'sent' in form && form.sent}
		<p role="status">{t.sent(form.sent)} {form.mail ? t.sentMail : t.sentNoMail}</p>
	{:else}
		<p>{t.lead}</p>
		<p class="hint">{t.member}</p>
		<form method="POST" action="?lang={data.lang}">
			{#if error}<p id="notice-error" class="error" role="alert">{error}</p>{/if}
			<div class="input">
				<label for="location">{t.location}</label>
				<input
					id="location"
					name="location"
					class="field"
					required
					maxlength={LIMITS.noticeLocation}
					value={typed?.location ?? ''}
					{...wrong('location', 'location-hint')}
				/>
				<p id="location-hint" class="hint">{t.locationHint}</p>
			</div>
			<fieldset {...wrong('reason')}>
				<legend>{t.reason}</legend>
				{#each reasons as [reason, text] (reason)}
					<label class="check">
						<input
							type="radio"
							name="reason"
							value={reason}
							required
							checked={typed?.reason === reason}
						/>
						<span>{text}</span>
					</label>
				{/each}
			</fieldset>
			<div class="input">
				<label for="explanation">{t.explanation}</label>
				<textarea
					id="explanation"
					name="explanation"
					class="field"
					rows="6"
					required
					maxlength={LIMITS.noticeExplanation}
					value={typed?.explanation ?? ''}
					{...wrong('explanation', 'explanation-hint')}></textarea>
				<p id="explanation-hint" class="hint">{t.explanationHint}</p>
			</div>
			<p id="who-hint" class="hint">{t.who}</p>
			<div class="input">
				<label for="name">{t.name}</label>
				<input
					id="name"
					name="name"
					class="field"
					autocomplete="name"
					maxlength={LIMITS.contactName}
					value={typed?.name ?? ''}
					{...wrong('name', 'who-hint')}
				/>
			</div>
			<div class="input">
				<label for="email">{t.email}</label>
				<input
					id="email"
					name="email"
					class="field"
					type="email"
					autocomplete="email"
					maxlength="254"
					value={typed?.email ?? ''}
					{...wrong('email', 'who-hint')}
				/>
			</div>
			<label class="check">
				<input type="checkbox" name="goodFaith" value="yes" required {...wrong('goodFaith')} />
				<span>{t.goodFaith}</span>
			</label>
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
