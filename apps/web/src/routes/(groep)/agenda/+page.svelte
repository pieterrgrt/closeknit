<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import { resolve } from '$app/paths';
	import Filters from '#lib/components/Filters.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import NewMark from '#lib/components/NewMark.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { eventText } from '#lib/i18n/events.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(eventText[data.lang]);
	const addError = $derived(form && 'error' in form ? form.error : null);
	const typed = $derived(form && 'typed' in form ? form.typed : null);
	const feed = $derived(form && 'feed' in form ? form.feed : null);
	const feedError = $derived(form && 'feedError' in form ? form.feedError : null);
	const hasFeed = $derived(!!feed || data.hasFeed);

	// Copying needs JavaScript; the link field itself does not.
	let scripted = $state(false);
	let copied = $state<boolean | null>(null);
	onMount(() => {
		scripted = true;
	});

	async function copy(link: string) {
		try {
			await navigator.clipboard.writeText(link);
			copied = true;
		} catch {
			copied = false;
		}
	}
	// svelte-ignore state_referenced_locally
	let repeat = $state(typed?.repeat ?? '');

	const floorQuery = $derived(data.floor ? `floor=${data.floor}` : '');
	const list = (extra: string): '' | `?${string}` => {
		const query = [data.query.slice(1), extra].filter(Boolean).join('&');
		return query ? `?${query}` : '';
	};
</script>

{#snippet row(event: (typeof data.upcoming)[number])}
	<li class="event">
		<div class="date" aria-hidden="true">
			<span>{event.leaf.weekday}</span>
			<span class="day">{event.leaf.day}</span>
			<span>{event.leaf.month}</span>
		</div>
		<div class="body">
			<h3>
				<!-- resolve() takes no query with a route that has a parameter. -->
				<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
				<a href={resolve('/(groep)/agenda/[id]', { id: event.id }) + data.query}>{event.title}</a>
				<NewMark lang={data.lang} since={data.since} at={event.createdAt} mine={event.mine} />
			</h3>
			{#if event.canceled}<p><span class="tag">{t.canceled}</span></p>{/if}
			<p class="meta">
				<time datetime={event.startsAt.toISOString()}>{event.when}</time>
				{#if event.location}· {event.location}{/if}
				{#if event.subgroup}· {event.subgroup}{/if}
				{#if event.edited}· {t.edited(event.edited)}{/if}
			</p>
			{#if !event.canceled}
				<p class="meta">
					{t.counts(event.going, event.maybe)}{#if event.attendance}. {t.yourAnswer[
							event.attendance
						]}{/if}
				</p>
			{/if}
		</div>
	</li>
{/snippet}

<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>

	<details open={!!addError}>
		<summary>{t.write}</summary>
		<form method="POST" action="{data.actionQuery}/add">
			{#if addError}<p class="error" role="alert">{t.errors[addError]}</p>{/if}
			<div class="input">
				<label for="event-title">{t.eventTitle}</label>
				<input
					id="event-title"
					name="title"
					class="field"
					required
					maxlength={LIMITS.eventTitle}
					value={typed?.title ?? ''}
					autocomplete="off"
				/>
			</div>
			<div class="input">
				<label for="event-starts">{t.starts}</label>
				<input
					id="event-starts"
					name="starts"
					type="datetime-local"
					class="field"
					required
					value={typed?.starts ?? ''}
					aria-describedby="event-time-hint"
				/>
				<p class="hint" id="event-time-hint">{t.timeHint}</p>
			</div>
			<div class="input">
				<label for="event-ends">{t.ends} <span class="hint">({t.optional})</span></label>
				<input
					id="event-ends"
					name="ends"
					type="datetime-local"
					class="field"
					value={typed?.ends ?? ''}
				/>
			</div>
			<div class="input">
				<label for="event-repeat">{t.repeat}</label>
				<select id="event-repeat" name="repeat" class="field" bind:value={repeat}>
					<option value="">{t.repeatNone}</option>
					<option value="1">{t.repeatWeekly}</option>
					<option value="2">{t.repeatEveryTwoWeeks}</option>
				</select>
			</div>
			{#if repeat}
				<div class="input">
					<label for="event-until">{t.until}</label>
					<input
						id="event-until"
						name="until"
						type="date"
						class="field"
						required
						value={typed?.until ?? ''}
						aria-describedby="event-until-hint"
					/>
					<p class="hint" id="event-until-hint">{t.untilHint}</p>
				</div>
			{/if}
			<div class="input">
				<label for="event-location">{t.location} <span class="hint">({t.optional})</span></label>
				<input
					id="event-location"
					name="location"
					class="field"
					maxlength={LIMITS.eventLocation}
					value={typed?.location ?? ''}
					autocomplete="off"
				/>
			</div>
			<div class="input">
				<label for="event-description"
					>{t.description} <span class="hint">({t.optional})</span></label
				>
				<textarea
					id="event-description"
					name="description"
					class="field"
					rows="3"
					maxlength={LIMITS.eventDescription}
					value={typed?.description ?? ''}></textarea>
			</div>
			<div class="input">
				<label for="event-capacity">{t.capacity} <span class="hint">({t.optional})</span></label>
				<input
					id="event-capacity"
					name="capacity"
					type="number"
					min="1"
					max={LIMITS.eventCapacity}
					step="1"
					inputmode="numeric"
					class="field"
					value={typed?.capacity ?? ''}
					aria-describedby="event-capacity-hint"
				/>
				<p class="hint" id="event-capacity-hint">{t.capacityHint}</p>
			</div>
			{#if data.floors.length}
				<div class="input">
					<label for="event-floor">{t.audience}</label>
					<select
						id="event-floor"
						name="floor"
						class="field"
						aria-describedby="event-floor-hint"
						value={typed?.floor ?? data.floor ?? ''}
					>
						<option value="">{t.everyone}</option>
						{#each data.floors as floor (floor.id)}
							<option value={floor.id}>{floor.name}</option>
						{/each}
					</select>
					<p class="hint" id="event-floor-hint">{t.audienceHint}</p>
				</div>
			{/if}
			<button type="submit" class="btn btn-primary">{t.publish}</button>
		</form>
	</details>

	{#if data.floors.length}
		<Filters
			label={t.filter}
			options={[
				{ label: t.all, href: resolve(`/(groep)/agenda${list('')}`), current: !data.floor },
				...data.floors.map((f) => ({
					label: f.name,
					href: resolve(`/(groep)/agenda${list(`floor=${f.id}`)}`),
					current: data.floor === f.id
				}))
			]}
		/>
	{/if}

	{#if data.firstPage}
		<section class="part" aria-labelledby="upcoming-heading">
			<h2 id="upcoming-heading">{t.upcoming}</h2>
			{#if data.upcoming.length}
				<ul>
					{#each data.upcoming as event (event.id)}{@render row(event)}{/each}
				</ul>
			{:else}
				<p class="hint">{t.empty}</p>
			{/if}
		</section>
	{/if}

	{#if data.past.length}
		<section class="part" aria-labelledby="past-heading">
			<h2 id="past-heading">{t.past}</h2>
			<ul>
				{#each data.past as event (event.id)}{@render row(event)}{/each}
			</ul>
		</section>
	{/if}
	{#if data.next}
		<a
			class="btn"
			href={resolve(
				`/(groep)/agenda${list([floorQuery, `before=${data.next}`].filter(Boolean).join('&'))}`
			)}>{t.older}</a
		>
	{/if}
	{#if !data.firstPage}
		<a href={resolve(`/(groep)/agenda${list(floorQuery)}`)}>{t.newest}</a>
	{/if}

	<details class="part subscribe" open={!!feed || !!feedError}>
		<summary>{t.subscribe}</summary>
		<p>{t.subscribeLead}</p>
		{#if feedError}<p class="error" role="alert">{t.errors[feedError]}</p>{/if}
		{#if feed}
			<div class="input">
				<label for="feed-link">{t.feedLink}</label>
				<input id="feed-link" class="field" readonly value={feed.link} />
			</div>
			<p class="hint">{t.feedOnce}</p>
			{#if scripted}
				<div class="buttons">
					<button type="button" class="btn btn-primary" onclick={() => copy(feed.link)}
						>{t.copy}</button
					>
				</div>
				<p class="meta" role="status">
					{copied === null ? '' : copied ? t.copied : t.copyFailed}
				</p>
			{/if}
		{/if}
		<form method="POST" action="{data.actionQuery}/subscribe">
			<button type="submit" class="btn">{hasFeed ? t.newFeed : t.makeFeed}</button>
		</form>
	</details>
</GroupScreen>

<style>
	details[open] summary {
		margin-bottom: 8px;
	}

	.subscribe {
		margin-top: 24px;
	}

	.subscribe p {
		margin: 0 0 8px;
	}

	.subscribe form {
		margin-top: 12px;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
		margin: 8px 0;
	}

	ul {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.event {
		display: flex;
		gap: 16px;
		align-items: flex-start;
		padding: 14px 0;
		border-bottom: var(--hairline);
	}

	.date {
		width: 60px;
		flex-shrink: 0;
		padding: 7px 0 8px;
		display: flex;
		flex-direction: column;
		align-items: center;
		border: var(--line);
		background: var(--surface);
		font-size: var(--text-s);
		line-height: 1.1;
	}

	.day {
		font-size: 1.625rem;
		font-weight: var(--bold);
	}

	.body {
		flex: 1;
		min-width: 0;
		display: flex;
		flex-direction: column;
		gap: 4px;
		overflow-wrap: anywhere;
	}

	h3 a {
		color: var(--ink);
	}
</style>
