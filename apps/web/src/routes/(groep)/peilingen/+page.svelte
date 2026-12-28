<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Byline from '#lib/components/Byline.svelte';
	import Filters from '#lib/components/Filters.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { percentage } from '#lib/demo/format.js';
	import { LIMITS } from '#lib/group-input.js';
	import { pollText } from '#lib/i18n/polls.js';
	import RemoveForm from '#lib/components/RemoveForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(pollText[data.lang]);
	const typed = $derived(form && 'typed' in form ? form.typed : null);
	const errorAt = (id: string) => (form && 'poll' in form && form.poll === id ? form.error : null);
	/** An error about a poll that is not (or no longer) on this page. */
	const lostError = $derived(
		form &&
			'poll' in form &&
			![...data.open, ...data.closed].some((poll) => poll.id === form.poll) &&
			form.error
	);

	const floorQuery = $derived(data.floor ? `floor=${data.floor}` : '');
	const list = (extra: string): '' | `?${string}` => {
		const query = [data.query.slice(1), extra].filter(Boolean).join('&');
		return query ? `?${query}` : '';
	};
</script>

{#snippet ballot(poll: (typeof data.open)[number])}
	<form method="POST" action="{data.actionQuery}/vote">
		<input type="hidden" name="poll" value={poll.id} />
		<fieldset>
			<legend class="visually-hidden">{poll.question}</legend>
			{#if poll.multiple}<p class="hint">{t.severalHint}</p>{/if}
			{#each poll.options as option (option.id)}
				<label class="option">
					<input
						type={poll.multiple ? 'checkbox' : 'radio'}
						name="option"
						value={option.id}
						checked={option.mine}
						required={!poll.multiple}
					/>
					<span>{option.label}</span>
				</label>
			{/each}
		</fieldset>
		<button type="submit" class="btn btn-primary">{t.vote}</button>
	</form>
{/snippet}

{#snippet card(poll: (typeof data.open)[number])}
	<li class="poll" id="poll-{poll.id}">
		<h3>{poll.question}</h3>
		<Byline
			lang={data.lang}
			author={poll.author}
			when={poll.when}
			at={poll.createdAt}
			floor={poll.subgroup}
		/>
		{#if errorAt(poll.id)}<p class="error" role="alert">{t.errors[errorAt(poll.id)!]}</p>{/if}

		{#if poll.voters !== null}
			<ul class="results">
				{#each poll.options as option (option.id)}
					{@const share = percentage(option.votes ?? 0, poll.voters)}
					<li>
						<div class="row">
							<span
								>{option.label}{option.mine ? ' ' : ''}{#if option.mine}<strong
										>({t.yourVote})</strong
									>{/if}</span
							>
							<span class="count">{t.votes(option.votes ?? 0)}</span>
						</div>
						<progress max="100" value={share} aria-label="{option.label}: {share}%"></progress>
					</li>
				{/each}
			</ul>
		{:else}
			{@render ballot(poll)}
		{/if}
		<p class="meta">
			{poll.voters === null ? t.resultLater : t.voters(poll.voters)}
			· {#if !poll.open}{t.isClosed}{:else if poll.closes}{t.closesAt(
					poll.closes
				)}{:else}{t.secret}{/if}
		</p>
		{#if poll.open && poll.voted}
			<details>
				<summary>{t.changeVote}</summary>
				{@render ballot(poll)}
			</details>
		{/if}
		{#if poll.manageable}
			<details>
				<summary
					>{t.manage} <span class="visually-hidden">{t.manageLabel(poll.question)}</span></summary
				>
				{#if poll.open}
					<form method="POST" action="{data.actionQuery}/close">
						<input type="hidden" name="poll" value={poll.id} />
						<p>{t.closeWarning}</p>
						<button type="submit" class="btn">{t.close}</button>
					</form>
				{/if}
				{#if poll.mine}
					<form method="POST" action="{data.actionQuery}/remove">
						<input type="hidden" name="poll" value={poll.id} />
						<p>{t.removeWarning}</p>
						<button type="submit" class="btn">{t.remove}</button>
					</form>
				{:else}
					<RemoveForm
						lang={data.lang}
						action="{data.actionQuery}/remove"
						label="{t.remove}: {poll.question}"
						id={poll.id}
						warning={t.removeWarning}
						failed={form}
					/>
				{/if}
			</details>
		{/if}
	</li>
{/snippet}

<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>
	{#if lostError}<p class="error" role="alert">{t.errors[lostError]}</p>{/if}

	<details open={!!typed}>
		<summary>{t.write}</summary>
		<form method="POST" action="{data.actionQuery}/add">
			{#if form?.error && typed}<p class="error" role="alert">{t.errors[form.error]}</p>{/if}
			<div class="input">
				<label for="poll-question">{t.question}</label>
				<input
					id="poll-question"
					name="question"
					class="field"
					required
					maxlength={LIMITS.pollQuestion}
					value={typed?.question ?? ''}
					autocomplete="off"
				/>
			</div>
			<div class="input">
				<label for="poll-options">{t.options}</label>
				<textarea
					id="poll-options"
					name="options"
					class="field"
					rows="4"
					required
					aria-describedby="poll-options-hint"
					value={typed?.options ?? ''}></textarea>
				<p class="hint" id="poll-options-hint">{t.optionsHint}</p>
			</div>
			<label class="check">
				<input type="checkbox" name="multiple" checked={typed?.multiple ?? false} />
				{t.multiple}
			</label>
			<div class="input">
				<label for="poll-closes">{t.closes} <span class="hint">({t.optional})</span></label>
				<input
					id="poll-closes"
					name="closes"
					type="datetime-local"
					class="field"
					value={typed?.closes ?? ''}
					aria-describedby="poll-closes-hint"
				/>
				<p class="hint" id="poll-closes-hint">{t.timeHint}</p>
			</div>
			{#if data.floors.length}
				<div class="input">
					<label for="poll-floor">{t.audience}</label>
					<select
						id="poll-floor"
						name="floor"
						class="field"
						aria-describedby="poll-floor-hint"
						value={typed?.floor ?? data.floor ?? ''}
					>
						<option value="">{t.everyone}</option>
						{#each data.floors as floor (floor.id)}
							<option value={floor.id}>{floor.name}</option>
						{/each}
					</select>
					<p class="hint" id="poll-floor-hint">{t.audienceHint}</p>
				</div>
			{/if}
			<button type="submit" class="btn btn-primary">{t.publish}</button>
		</form>
	</details>

	{#if data.floors.length}
		<Filters
			label={t.filter}
			options={[
				{ label: t.all, href: resolve(`/(groep)/peilingen${list('')}`), current: !data.floor },
				...data.floors.map((f) => ({
					label: f.name,
					href: resolve(`/(groep)/peilingen${list(`floor=${f.id}`)}`),
					current: data.floor === f.id
				}))
			]}
		/>
	{/if}

	{#if data.open.length}
		<ul class="polls" aria-label={t.title}>
			{#each data.open as poll (poll.id)}{@render card(poll)}{/each}
		</ul>
	{:else if data.firstPage}
		<p class="hint">{t.empty}</p>
	{/if}

	{#if data.closed.length}
		<section class="part" aria-labelledby="closed-heading">
			<h2 id="closed-heading">{t.closed}</h2>
			<ul class="polls">
				{#each data.closed as poll (poll.id)}{@render card(poll)}{/each}
			</ul>
		</section>
	{/if}
	{#if data.next}
		<a
			class="btn"
			href={resolve(
				`/(groep)/peilingen${list([floorQuery, `before=${data.next}`].filter(Boolean).join('&'))}`
			)}>{t.older}</a
		>
	{/if}
	{#if !data.firstPage}
		<a href={resolve(`/(groep)/peilingen${list(floorQuery)}`)}>{t.newest}</a>
	{/if}
</GroupScreen>

<style>
	details[open] summary {
		margin-bottom: 8px;
	}

	.polls,
	.results {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 24px;
	}

	.results {
		gap: 12px;
	}

	.poll {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding-bottom: 16px;
		border-bottom: var(--hairline);
		overflow-wrap: anywhere;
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
		padding: 8px 14px;
		border: var(--line);
		cursor: pointer;
	}

	.option span {
		min-width: 0;
	}

	.option:has(input:checked) {
		background: var(--soft);
	}

	.check {
		min-height: var(--tap);
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.option input,
	.check input {
		width: 18px;
		height: 18px;
		flex-shrink: 0;
	}

	.row {
		display: flex;
		justify-content: space-between;
		gap: 12px;
	}

	.row span:first-child {
		min-width: 0;
	}

	.count {
		flex-shrink: 0;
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
</style>
