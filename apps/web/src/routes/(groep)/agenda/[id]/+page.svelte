<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Byline from '#lib/components/Byline.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { boardText } from '#lib/i18n/board.js';
	import { eventText } from '#lib/i18n/events.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(eventText[data.lang]);
	const names = $derived(boardText[data.lang]);
	const answers = ['going', 'maybe'] as const;
</script>

{#snippet people(heading: string, id: string, list: typeof data.going)}
	{#if list.length}
		<section class="part" aria-labelledby={id}>
			<h2 {id}>{heading} ({list.length})</h2>
			<ul class="people">
				{#each list as person, i (i)}
					<li>
						{person.author.name ?? names.noName}
						{#if person.author.unit}<span class="meta">{names.unitShort(person.author.unit)}</span
							>{/if}
						{#if person.mine}<span class="meta">({t.you})</span>{/if}
					</li>
				{/each}
			</ul>
		</section>
	{/if}
{/snippet}

<GroupScreen {data} title={data.event.title}>
	<a class="back" href={resolve(`/(groep)/agenda${data.query}`)}>{t.back}</a>

	<article>
		<h1>{data.event.title}</h1>
		{#if data.event.canceled}<p><span class="tag">{t.canceled}</span></p>{/if}
		<p class="when">
			<time datetime={data.event.startsAt.toISOString()}>{data.event.when}</time>
			{#if data.event.location}<br />{data.event.location}{/if}
		</p>
		{#if data.event.description}<p class="text">{data.event.description}</p>{/if}
		<Byline
			lang={data.lang}
			author={data.event.author}
			when={data.event.posted}
			at={data.event.createdAt}
			floor={data.event.subgroup}
		/>
	</article>

	<!-- resolve() takes no query with a route that has a parameter. -->
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<p class="actions">
		<a
			class="btn"
			data-sveltekit-reload
			href={resolve('/(groep)/agenda/[id]/agenda.ics', { id: data.event.id }) + data.query}
			>{t.addToCalendar}</a
		>
	</p>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->

	{#if form?.error}<p class="error" role="alert">{t.errors[form.error]}</p>{/if}

	{#if !data.event.canceled && !data.event.past}
		<form method="POST" action="{data.actionQuery}/answer">
			<fieldset>
				<legend>{t.attendance}</legend>
				{#each answers as status (status)}
					<button
						type="submit"
						name="status"
						value={status}
						class="chip"
						aria-pressed={data.event.attendance === status}>{t[status]}</button
					>
				{/each}
				{#if data.event.attendance}
					<button type="submit" name="status" value="none" class="link">{t.withdraw}</button>
				{/if}
			</fieldset>
		</form>
	{/if}

	{@render people(t.who, 'going-heading', data.going)}
	{@render people(t.maybeWho, 'maybe-heading', data.maybe)}

	{#if data.event.manageable}
		<div class="manage">
			{#if !data.event.canceled && !data.event.past}
				<details>
					<summary>{t.cancel}</summary>
					<form method="POST" action="{data.actionQuery}/cancel">
						<p>{t.cancelWarning}</p>
						<button type="submit" class="btn">{t.cancel}</button>
					</form>
				</details>
			{/if}
			<details>
				<summary>{t.removeEvent}</summary>
				<form method="POST" action="{data.actionQuery}/remove">
					<p>{t.removeWarning}</p>
					<button type="submit" class="btn">{t.remove}</button>
				</form>
			</details>
		</div>
	{/if}
</GroupScreen>

<style>
	.back {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
	}

	article {
		display: flex;
		flex-direction: column;
		gap: 12px;
		overflow-wrap: anywhere;
	}

	.actions {
		margin: 0;
	}

	.when {
		font-size: var(--text-l);
	}

	.text {
		color: var(--body);
		white-space: pre-wrap;
	}

	fieldset {
		margin: 0;
		padding: 0;
		border: 0;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	legend {
		padding: 0;
		margin-bottom: 8px;
		font-weight: 600;
	}

	.people {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 6px;
		overflow-wrap: anywhere;
	}

	.manage {
		display: flex;
		flex-wrap: wrap;
		align-items: flex-start;
		gap: 8px 16px;
	}
</style>
