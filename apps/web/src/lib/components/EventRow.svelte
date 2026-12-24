<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import type { EventItem } from '#lib/demo/data.js';
	import { joinNames } from '#lib/demo/format.js';
	import { demoFor } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { Lang } from '#lib/i18n/login.js';

	interface Props {
		lang: Lang;
		event: EventItem;
		detailed?: boolean;
	}

	let { lang, event, detailed = false }: Props = $props();
	const t = $derived(demoText[lang]);

	// Change the shared demo state, not the prop.
	function toggle() {
		const stored = demoFor(lang).events.find((e) => e.id === event.id);
		if (stored) stored.attending = !stored.attending;
	}

	const who = $derived(
		event.attending
			? t.event.whoAttending(event.attendees)
			: event.attendees.length
				? t.event.whoOthers(joinNames(event.attendees, lang), event.attendees.length === 1)
				: t.event.whoNone
	);
</script>

<article class="event">
	<div class="date" aria-hidden="true">
		<span class="weekday">{event.weekday}</span>
		<span class="day">{event.day}</span>
		<span class="month">{event.month}</span>
	</div>
	<div class="body">
		<h3>{event.title}</h3>
		<p class="meta">
			<span class="visually-hidden">{event.weekday} {event.day} {event.month}, </span>{event.time} · {event.place}
		</p>
		{#if detailed}
			<p class="description">{event.description}</p>
		{/if}
		<p class="meta">{who}</p>
		<button
			type="button"
			class="btn btn-small"
			class:btn-primary={!event.attending}
			aria-pressed={event.attending}
			onclick={() => toggle()}
		>
			{event.attending ? t.event.withdraw : t.event.attend}
		</button>
	</div>
</article>

<style>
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
		line-height: 1.1;
	}

	.weekday,
	.month {
		font-size: var(--text-s);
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
		align-items: flex-start;
	}

	h3 {
		font-size: var(--text-l);
		font-weight: var(--bold);
	}

	.description {
		color: var(--body);
		font-size: 0.9375rem;
	}

	.btn {
		margin-top: 6px;
	}
</style>
