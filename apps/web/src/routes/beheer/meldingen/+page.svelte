<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Where whoever runs this server decides on notices, and on reports a group left open. -->
<script lang="ts">
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import DecisionForm from '#lib/components/DecisionForm.svelte';
	import { noticeText } from '#lib/i18n/notices.js';
	import { reportText } from '#lib/i18n/reports.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(noticeText[data.lang]);
	const r = $derived(reportText[data.lang]);
	const action = $derived(`${data.actionQuery}/decide`);
	const problem = $derived(form && 'error' in form ? form : null);
	const failed = (id: string) => (problem?.id === id ? problem : null);
	const notMailed = $derived(form && 'notMailed' in form ? form.notMailed : null);
</script>

<AuthScreen lang={data.lang} title={t.adminTitle} top>
	<h1>{t.adminTitle}</h1>
	{#if notMailed}
		<p class="error" role="alert">{t.notMailed(notMailed.number, notMailed.email)}</p>
	{/if}
	{#if problem?.error && ![...data.notices, ...data.overdue].some((x) => x.id === problem.id)}
		<p class="error" role="alert">{r.errors[problem.error]}</p>
	{/if}

	<section aria-labelledby="notices-heading">
		<h2 id="notices-heading">{t.noticesTitle}</h2>
		{#each data.notices as notice (notice.id)}
			<article>
				<p class="hint">{t.number(notice.number)} · {r.reportedAt(notice.when)}</p>
				<p><strong>{t.reasons[notice.reason]}</strong></p>
				<p class="text">{notice.explanation}</p>
				<dl>
					<dt>{t.place}</dt>
					<dd class="text">{notice.location}</dd>
					{#if notice.groupName}
						<dt>{t.group}</dt>
						<dd>{notice.groupName}</dd>
					{/if}
					<dt>{t.from}</dt>
					<dd class="text">
						{[notice.name, notice.email].filter(Boolean).join(', ') || t.anonymous}
					</dd>
				</dl>
				{#if notice.text !== null && notice.kind}
					<p class="hint">{t.kinds[notice.kind]}</p>
					<blockquote class="text">{notice.text}</blockquote>
				{:else}
					<p class="hint">{t.notFound}</p>
				{/if}
				<DecisionForm
					lang={data.lang}
					{action}
					id={notice.id}
					what="notice"
					hint={t.decisionHint}
					error={failed(notice.id)?.error}
					typed={failed(notice.id)?.typed}
				/>
			</article>
		{:else}
			<p class="hint">{t.noNotices}</p>
		{/each}
	</section>

	<section aria-labelledby="overdue-heading">
		<h2 id="overdue-heading">{t.overdueTitle}</h2>
		<p class="hint">{t.overdueLead}</p>
		{#each data.overdue as report (report.id)}
			<article>
				<p class="hint">
					{t.kinds[report.kind]} · {report.groupName} · {r.reportedAt(report.when)}
				</p>
				<p><strong>{r.reasons[report.reason]}</strong></p>
				{#if report.explanation}<p class="text">{report.explanation}</p>{/if}
				{#if report.text === null}
					<p class="hint">{r.gone}</p>
				{:else}
					<blockquote class="text">{report.text}</blockquote>
				{/if}
				<DecisionForm
					lang={data.lang}
					{action}
					id={report.id}
					what="report"
					hint={t.decisionHint}
					error={failed(report.id)?.error}
					typed={failed(report.id)?.typed}
				/>
			</article>
		{:else}
			<p class="hint">{t.noOverdue}</p>
		{/each}
	</section>
</AuthScreen>

<style>
	section {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	article {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 14px;
		border: var(--line);
		background: var(--surface);
	}

	.text {
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	dl {
		margin: 0;
	}

	dt {
		font-size: var(--text-s);
		color: var(--muted);
	}

	dd {
		margin: 0 0 6px;
	}

	blockquote {
		margin: 0;
		padding-left: 12px;
		border-left: 2px solid var(--rule);
	}
</style>
