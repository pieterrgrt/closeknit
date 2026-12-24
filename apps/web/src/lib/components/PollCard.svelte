<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Results appear only after voting, so nobody follows the crowd. -->
<script lang="ts">
	import { percentage } from '#lib/demo/format.js';
	import { demoFor } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { Lang } from '#lib/i18n/login.js';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(demoText[lang]);
	const poll = $derived(demoFor(lang).poll);
	const total = $derived(poll.options.reduce((sum, o) => sum + o.votes, 0));
	let choice = $state<string | null>(null);

	function vote(event: SubmitEvent) {
		event.preventDefault();
		if (!choice) return;
		const current = demoFor(lang).poll;
		const option = current.options.find((o) => o.id === choice);
		if (option) option.votes += 1;
		current.voted = choice;
	}

	function undo() {
		const current = demoFor(lang).poll;
		const option = current.options.find((o) => o.id === current.voted);
		if (option) option.votes -= 1;
		current.voted = null;
	}
</script>

<section class="poll" aria-labelledby="poll-title">
	<h2 id="poll-title">{t.poll.heading}</h2>
	<p class="question">{poll.question}</p>

	{#if poll.voted}
		<ul class="results">
			{#each poll.options as option (option.id)}
				{@const pct = percentage(option.votes, total)}
				<li>
					<div class="row">
						<span>
							{option.label}
							{#if option.id === poll.voted}<strong class="mine">· {t.poll.yourVote}</strong>{/if}
						</span>
						<span class="pct">{pct}%</span>
					</div>
					<progress max="100" value={pct} aria-label={`${option.label}: ${pct}%`}></progress>
				</li>
			{/each}
		</ul>
		<p class="meta">
			{t.poll.votes(total)} · {poll.closes} ·
			<button type="button" class="link" onclick={undo}>{t.poll.changeVote}</button>
		</p>
	{:else}
		<form onsubmit={vote}>
			<fieldset>
				<legend class="visually-hidden">{poll.question}</legend>
				{#each poll.options as option (option.id)}
					<label class="option">
						<input type="radio" name="poll" value={option.id} bind:group={choice} />
						{option.label}
					</label>
				{/each}
			</fieldset>
			<div class="actions">
				<button type="submit" class="btn btn-primary btn-small" disabled={!choice}
					>{t.poll.vote}</button
				>
				<span class="meta">{t.poll.resultAfter} · {poll.closes}</span>
			</div>
		</form>
	{/if}
</section>

<style>
	.poll {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.question {
		color: var(--body);
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
	}

	.option {
		min-height: 48px;
		display: flex;
		align-items: center;
		gap: 12px;
		padding: 0 14px;
		border: var(--line);
		cursor: pointer;
	}

	.option:has(input:checked) {
		background: var(--soft);
	}

	.option input {
		width: 18px;
		height: 18px;
		accent-color: var(--accent);
	}

	.actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
		margin-top: 4px;
	}

	.results {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.row {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}

	.mine {
		color: var(--accent);
		font-weight: 600;
	}

	.pct {
		font-variant-numeric: tabular-nums;
		color: var(--muted);
	}

	progress {
		width: 100%;
		height: 14px;
		appearance: none;
		border: var(--line);
		background: var(--surface);
	}

	progress::-webkit-progress-bar {
		background: var(--surface);
	}

	progress::-webkit-progress-value {
		background: var(--accent);
	}

	progress::-moz-progress-bar {
		background: var(--accent);
	}

	.link {
		color: var(--accent);
	}
</style>
