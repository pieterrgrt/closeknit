<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Byline from '#lib/components/Byline.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { boardText } from '#lib/i18n/board.js';
	import { eventText } from '#lib/i18n/events.js';
	import { toLocalInput } from '#lib/local-time.js';
	import RemoveForm from '#lib/components/RemoveForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(eventText[data.lang]);
	const names = $derived(boardText[data.lang]);
	const answers = ['going', 'maybe'] as const;
	const editError = $derived(form && 'editError' in form ? form.editError : null);
	const edit = $derived(form && 'editTyped' in form ? form.editTyped : null);
	const full = $derived(data.event.capacity !== null && data.event.going >= data.event.capacity);
	const blocked = $derived(full && data.event.attendance !== 'going');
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
		{#if data.event.seriesId}
			<p class="meta">{t.seriesOf(data.event.seriesCount ?? 0)}</p>
		{/if}
		{#if data.event.capacity !== null}
			<p class="meta">
				{t.capacityCount(data.event.going, data.event.capacity)}{#if full}
					<span class="tag">{t.full}</span>{/if}
			</p>
		{/if}
		{#if data.event.description}<p class="text">{data.event.description}</p>{/if}
		<Byline
			lang={data.lang}
			author={data.event.author}
			when={data.event.posted}
			at={data.event.createdAt}
			floor={data.event.subgroup}
			edited={data.event.edited}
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
						disabled={status === 'going' && blocked}
						aria-describedby={status === 'going' && blocked ? 'event-full-hint' : undefined}
						aria-pressed={data.event.attendance === status}>{t[status]}</button
					>
				{/each}
				{#if data.event.attendance}
					<button type="submit" name="status" value="none" class="link">{t.withdraw}</button>
				{/if}
			</fieldset>
		</form>
		{#if blocked}
			<p class="hint" id="event-full-hint">{t.fullHint}</p>
		{/if}
	{/if}

	{@render people(t.who, 'going-heading', data.going)}
	{@render people(t.maybeWho, 'maybe-heading', data.maybe)}

	{#if data.event.manageable}
		<div class="manage">
			{#if data.event.mine && !data.event.canceled}
				<details open={!!editError}>
					<summary>{t.edit}</summary>
					<form method="POST" action="{data.actionQuery}/edit">
						{#if editError}<p class="error" role="alert">{t.errors[editError]}</p>{/if}
						<div class="input">
							<label for="edit-event-title">{t.eventTitle}</label>
							<input
								id="edit-event-title"
								name="title"
								class="field"
								required
								maxlength={LIMITS.eventTitle}
								value={edit?.title ?? data.event.title}
								autocomplete="off"
							/>
						</div>
						<div class="input">
							<label for="edit-event-starts">{t.starts}</label>
							<input
								id="edit-event-starts"
								name="starts"
								type="datetime-local"
								class="field"
								required
								value={edit?.starts ?? toLocalInput(data.event.startsAt)}
								aria-describedby="edit-event-time-hint"
							/>
							<p class="hint" id="edit-event-time-hint">{t.timeHint}</p>
						</div>
						<div class="input">
							<label for="edit-event-ends">{t.ends} <span class="hint">({t.optional})</span></label>
							<input
								id="edit-event-ends"
								name="ends"
								type="datetime-local"
								class="field"
								value={edit?.ends ?? (data.event.endsAt ? toLocalInput(data.event.endsAt) : '')}
							/>
						</div>
						<div class="input">
							<label for="edit-event-location"
								>{t.location} <span class="hint">({t.optional})</span></label
							>
							<input
								id="edit-event-location"
								name="location"
								class="field"
								maxlength={LIMITS.eventLocation}
								value={edit?.location ?? data.event.location}
								autocomplete="off"
							/>
						</div>
						<div class="input">
							<label for="edit-event-description"
								>{t.description} <span class="hint">({t.optional})</span></label
							>
							<textarea
								id="edit-event-description"
								name="description"
								class="field"
								rows="3"
								maxlength={LIMITS.eventDescription}
								value={edit?.description ?? data.event.description}></textarea>
						</div>
						<div class="input">
							<label for="edit-event-capacity"
								>{t.capacity} <span class="hint">({t.optional})</span></label
							>
							<input
								id="edit-event-capacity"
								name="capacity"
								type="number"
								min="1"
								max={LIMITS.eventCapacity}
								step="1"
								inputmode="numeric"
								class="field"
								value={edit?.capacity ?? data.event.capacity ?? ''}
								aria-describedby="edit-event-capacity-hint"
							/>
							<p class="hint" id="edit-event-capacity-hint">{t.capacityHint}</p>
						</div>
						<button type="submit" class="btn btn-primary">{t.save}</button>
					</form>
				</details>
			{/if}
			{#if !data.event.canceled && !data.event.past}
				<details>
					<summary>{t.cancel}</summary>
					<form method="POST" action="{data.actionQuery}/cancel">
						<p>{t.cancelWarning}</p>
						<button type="submit" class="btn">{t.cancel}</button>
					</form>
				</details>
			{/if}
			{#if data.event.seriesId && data.event.mine}
				<details>
					<summary>{t.cancelSeries}</summary>
					<form method="POST" action="{data.actionQuery}/cancelSeries">
						<p>{t.cancelSeriesWarning}</p>
						<button type="submit" class="btn">{t.cancelSeries}</button>
					</form>
				</details>
			{/if}
			{#if data.event.mine}
				<details>
					<summary>{t.removeEvent}</summary>
					<form method="POST" action="{data.actionQuery}/remove">
						<p>{t.removeWarning}</p>
						<button type="submit" class="btn">{t.remove}</button>
					</form>
				</details>
			{:else}
				<RemoveForm
					lang={data.lang}
					action="{data.actionQuery}/remove"
					label={t.removeEvent}
					id={data.event.id}
					warning={t.removeWarning}
					failed={form}
				/>
			{/if}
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

	.chip:disabled {
		border-color: var(--muted);
		color: var(--muted);
		cursor: not-allowed;
	}

	.chip:disabled:hover {
		background: transparent;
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

	.manage details[open] {
		flex-basis: 100%;
		min-width: 0;
	}
</style>
