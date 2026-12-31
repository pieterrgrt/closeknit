<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Filters from '#lib/components/Filters.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Search from '#lib/components/Search.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { boardText } from '#lib/i18n/board.js';
	import { itemText } from '#lib/i18n/items.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(itemText[data.lang]);
	const names = $derived(boardText[data.lang]);
	const kinds = ['lend', 'give'] as const;

	const list = (extra: string): '' | `?${string}` => {
		const query = [data.query.slice(1), data.q && `q=${encodeURIComponent(data.q)}`, extra]
			.filter(Boolean)
			.join('&');
		return query ? `?${query}` : '';
	};
	const hidden = $derived({
		...(data.mine || data.kind ? { kind: data.mine ? 'mine' : data.kind! } : {}),
		...(data.query ? { lang: data.lang } : {})
	});
</script>

{#snippet loans(heading: string, id: string, list: typeof data.loans.borrowed)}
	{#if list.length}
		<section aria-labelledby={id}>
			<h2 {id}>{heading}</h2>
			<ul>
				{#each list as loan (loan.id)}
					<li>
						<!-- resolve() takes no query with a route that has a parameter. -->
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={resolve('/(groep)/uitleen/[id]', { id: loan.id }) + data.query}>{loan.title}</a
						>
						{#if loan.returnBy}
							<span>{t.returnBy} {loan.returnWhen}</span>
							{#if loan.returnState}
								<span class="tag">{t.returnStates[loan.returnState]}</span>
							{/if}
						{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>

	{#if data.loans.borrowed.length || data.loans.lent.length}
		<div class="loans">
			{@render loans(t.loans.borrowed, 'loans-borrowed', data.loans.borrowed)}
			{@render loans(t.loans.lent, 'loans-lent', data.loans.lent)}
		</div>
	{/if}

	<details open={!!form?.error}>
		<summary>{t.write}</summary>
		<form method="POST" action="{data.actionQuery}/add">
			{#if form?.error}<p class="error" role="alert">{t.errors[form.error]}</p>{/if}
			<div class="input">
				<label for="item-title">{t.itemTitle}</label>
				<input
					id="item-title"
					name="title"
					class="field"
					required
					maxlength={LIMITS.itemTitle}
					value={form?.typed.title ?? ''}
					autocomplete="off"
				/>
			</div>
			<fieldset>
				<legend>{t.kind}</legend>
				{#each kinds as kind (kind)}
					<label class="choice">
						<input
							type="radio"
							name="kind"
							value={kind}
							required
							checked={form?.typed.kind === kind}
						/>
						{t.kinds[kind]}
					</label>
				{/each}
			</fieldset>
			<div class="input">
				<label for="item-description"
					>{t.description} <span class="hint">({t.optional})</span></label
				>
				<textarea
					id="item-description"
					name="description"
					class="field"
					rows="3"
					maxlength={LIMITS.itemDescription}
					value={form?.typed.description ?? ''}></textarea>
			</div>
			<button type="submit" class="btn btn-primary">{t.publish}</button>
		</form>
	</details>

	<Filters
		label={t.filter}
		options={[
			{
				label: t.all,
				href: resolve(`/(groep)/uitleen${list('')}`),
				current: !data.kind && !data.mine
			},
			...kinds.map((kind) => ({
				label: t.kindTags[kind],
				href: resolve(`/(groep)/uitleen${list(`kind=${kind}`)}`),
				current: data.kind === kind
			})),
			{ label: t.mine, href: resolve(`/(groep)/uitleen${list('kind=mine')}`), current: data.mine }
		]}
	/>

	<Search
		id="item-search"
		label={t.search}
		submit={t.searchButton}
		value={data.q}
		max={LIMITS.search}
		{hidden}
	/>

	{#if data.items.length}
		<ul class="items" aria-label={t.title}>
			{#each data.items as item (item.id)}
				<li>
					<span class="icon"><Icon name="box" size={26} /></span>
					<div class="text">
						<h2>
							<!-- resolve() takes no query with a route that has a parameter. -->
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
							<a href={resolve('/(groep)/uitleen/[id]', { id: item.id }) + data.query}
								>{item.title}</a
							>
						</h2>
						<p class="meta">
							{item.author.name ?? names.noName}
							{#if item.author.unit}· {names.unitShort(item.author.unit)}{/if}
						</p>
						{#if item.description}<p class="note">{item.description}</p>{/if}
						<p class="tags">
							<span class="tag">{t.kindTags[item.kind]}</span>
							{#if item.status !== 'available'}<span class="tag">{t.statuses[item.status]}</span
								>{/if}
							{#if item.requestCount}<span class="tag">{t.requestCount(item.requestCount)}</span
								>{/if}
						</p>
						{#if item.requested}<p class="asked"><Icon name="check" size={16} /> {t.asked}</p>{/if}
					</div>
				</li>
			{/each}
		</ul>
	{:else}
		<p class="hint">{data.q ? t.noSearchResults : t.empty}</p>
	{/if}
</GroupScreen>

<style>
	details[open] summary {
		margin-bottom: 8px;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
	}

	legend {
		padding: 0;
		font-weight: 600;
	}

	.choice {
		min-height: var(--tap);
		display: flex;
		align-items: center;
		gap: 12px;
	}

	.choice input {
		width: 18px;
		height: 18px;
	}

	.items {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.items li {
		display: grid;
		grid-template-columns: auto minmax(0, 1fr);
		gap: 14px;
		padding: 16px 0;
		border-bottom: var(--hairline);
	}

	.icon {
		width: 56px;
		height: 56px;
		border: var(--line);
		background: var(--soft);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.text {
		display: flex;
		flex-direction: column;
		gap: 4px;
		overflow-wrap: anywhere;
	}

	h2 {
		font-size: var(--text-l);
	}

	h2 a {
		color: var(--ink);
	}

	.note {
		color: var(--body);
		white-space: pre-wrap;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
		overflow: hidden;
	}

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.asked {
		display: flex;
		align-items: center;
		gap: 6px;
		color: var(--accent);
	}

	.loans {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.loans section {
		padding-left: 14px;
		border-left: 2px solid var(--rule);
	}

	.loans h2 {
		font-size: var(--text-m);
	}

	.loans ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.loans li {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}
</style>
