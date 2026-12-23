<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { reportText } from '#lib/i18n/reports.js';
	import type { ReportKind } from '@closeknit/db';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(reportText[data.lang]);
	const kind = (k: ReportKind) =>
		({ post: t.kindPost, comment: t.kindComment, message: t.kindMessage })[k];
	const failed = (id: string) => (form?.id === id ? form : null);
</script>

<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>

	{#if data.isAdmin}
		<section class="part" aria-labelledby="open-heading">
			<h2 id="open-heading">{t.openTitle}</h2>
			<p class="hint">{t.openLead}</p>
			{#if form?.error && !form.id}
				<p class="error" role="alert">{t.errors[form.error]}</p>
			{/if}
			{#if data.open.length}
				<ul class="reports">
					{#each data.open as report (report.id)}
						{@const err = failed(report.id)}
						<li>
							<p class="meta">
								<strong>{kind(report.kind)}</strong> · {t.writtenAt(report.writtenWhen)} ·
								{t.reportedAt(report.reportedWhen)}
							</p>
							{#if report.text === null}
								<p class="hint">{t.gone}</p>
							{:else}
								<blockquote class="text">{report.text}</blockquote>
							{/if}
							{#if report.postId}
								<!-- resolve() with the language behind it, as on the notice board. -->
								<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
								<a href={resolve('/(groep)/prikbord/[id]', { id: report.postId }) + data.query}
									>{t.open}<span class="visually-hidden">: {report.postTitle}</span></a
								>
							{/if}
							<p>
								<span class="label">{t.groundLabel}:</span>
								{t.reasons[report.reason]}
							</p>
							{#if report.explanation}<p class="text">{report.explanation}</p>{/if}

							<form method="POST" action="{data.actionQuery}/decide">
								<input type="hidden" name="id" value={report.id} />
								{#if err?.error}<p class="error" role="alert">{t.errors[err.error]}</p>{/if}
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
									<label for="reason-{report.id}">{t.decisionReason}</label>
									<textarea
										id="reason-{report.id}"
										name="reason"
										class="field"
										rows="3"
										required
										maxlength={LIMITS.decisionReason}
										aria-describedby="reason-hint-{report.id}"
										value={err?.typed ?? ''}></textarea>
									<p id="reason-hint-{report.id}" class="hint">{t.decisionHint}</p>
								</div>
								<button type="submit" class="btn btn-primary">{t.decide}</button>
							</form>
						</li>
					{/each}
				</ul>
			{:else}
				<p class="hint">{t.noOpen}</p>
			{/if}
		</section>
	{/if}

	{#if data.removals.length}
		<section class="part" aria-labelledby="removals-heading">
			<h2 id="removals-heading">{t.removalsTitle}</h2>
			<p class="hint">{t.removalsLead}</p>
			<ul class="reports">
				{#each data.removals as removal, i (i)}
					<li>
						<p class="meta">
							{t.removalLine(kind(removal.kind), removal.writtenWhen, removal.decidedWhen)}
						</p>
						<p><span class="label">{t.groundLabel}:</span> {t.reasons[removal.reason]}</p>
						<p class="text">{removal.decisionReason}</p>
					</li>
				{/each}
			</ul>
		</section>
	{/if}

	<section class="part" aria-labelledby="mine-heading">
		<h2 id="mine-heading">{t.mineTitle}</h2>
		{#if data.mine.length}
			<ul class="reports">
				{#each data.mine as report (report.id)}
					<li>
						<p class="meta">
							<strong>{kind(report.kind)}</strong>
							{#if report.postTitle}· {report.postTitle}{/if} · {t.reportedAt(report.reportedWhen)}
						</p>
						<p>
							<span class="label">{t.status[report.status]}</span>
							{#if report.decidedWhen}· {report.decidedWhen}{/if}
						</p>
						{#if report.decisionReason}<p class="text">{report.decisionReason}</p>{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{t.noMine}</p>
		{/if}
	</section>
</GroupScreen>

<style>
	.reports {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.reports > li {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 14px;
		border: var(--line);
		background: var(--surface);
	}

	.meta {
		font-size: var(--text-s);
		color: var(--muted);
	}

	.label {
		font-weight: 600;
	}

	.text {
		color: var(--body);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	blockquote {
		margin: 0;
		padding-left: 12px;
		border-left: 2px solid var(--rule);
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

	a {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
	}
</style>
