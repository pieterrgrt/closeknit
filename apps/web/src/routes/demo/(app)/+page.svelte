<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import EventRow from '#lib/components/EventRow.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import PollCard from '#lib/components/PollCard.svelte';
	import { demoData } from '#lib/demo/data.js';
	import { demoFor } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(demoText[lang]);
	const content = $derived(demoData[lang]);
	const demo = $derived(demoFor(lang));
	const query = $derived(`?lang=${lang}`);

	const latestPosts = $derived(demo.posts.filter((p) => !p.pinned).slice(0, 2));
	const available = $derived(demo.items.filter((i) => !i.requested).slice(0, 2));
</script>

<svelte:head>
	<title>{t.overview.title(content.group.name)}</title>
</svelte:head>

<!-- The house: two floors of windows, a few of them lit in a flat colour. -->
<div class="cover" aria-hidden="true">
	<svg viewBox="0 0 320 116">
		<path class="frame" d="M20 12h280v104H20z" />
		<path class="frame" d="M8 4h304v8H8z" />
		{#each [0, 1, 2, 3, 4, 5] as n (n)}
			<rect class="frame pane-{n}" x={34 + n * 43.5} y="24" width="34" height="36" />
			<rect class="frame pane-{n + 6}" x={34 + n * 43.5} y="72" width="34" height="36" />
		{/each}
	</svg>
</div>

<div class="page">
	<header class="masthead">
		<p class="eyebrow">{content.group.dateLine}</p>
		<h1>{content.group.name}</h1>
		<p class="meta">{content.group.place} · {t.neighbours(content.group.members)}</p>
	</header>

	<div class="columns">
		<div class="column">
			<section class="notice" aria-labelledby="notice-title">
				<p class="from">{content.announcement.from}</p>
				<h2 id="notice-title">{content.announcement.title}</h2>
				<p>{content.announcement.body}</p>
			</section>

			<section aria-labelledby="week-title">
				<div class="section-head">
					<h2 id="week-title">{t.overview.thisWeek}</h2>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a href={resolve('/demo/(app)/agenda') + query}>{t.overview.agenda}</a>
				</div>
				{#each demo.events.slice(0, 2) as event (event.id)}
					<EventRow {lang} {event} />
				{/each}
			</section>

			<section aria-labelledby="board-title">
				<div class="section-head">
					<h2 id="board-title">{t.overview.board}</h2>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a href={resolve('/demo/(app)/prikbord') + query}>{t.all}</a>
				</div>
				{#each latestPosts as post (post.id)}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="summary" href={resolve('/demo/(app)/prikbord') + query}>
						<span class="summary-title">{post.title}</span>
						<span class="meta">
							{post.author} · {post.unit} · {post.when}{post.comments.length
								? ` · ${t.replies(post.comments.length)}`
								: ''}
						</span>
					</a>
				{/each}
			</section>
		</div>

		<div class="column">
			<section aria-labelledby="lend-title">
				<div class="section-head">
					<h2 id="lend-title">{t.overview.lending}</h2>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a href={resolve('/demo/(app)/uitleen') + query}>{t.all}</a>
				</div>
				{#each available as item (item.id)}
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="item" href={resolve('/demo/(app)/uitleen') + query}>
						<span class="item-icon"><Icon name="box" size={24} /></span>
						<span class="item-text">
							<span class="summary-title">{item.title}</span>
							<span class="meta">
								{t.itemMeta(t.itemTags[item.kind], item.owner, item.unit)}
							</span>
						</span>
					</a>
				{/each}
			</section>

			<PollCard {lang} />
		</div>
	</div>

	<p class="end">{t.overview.end1}<br />{t.overview.end2}</p>
</div>

<style>
	.cover {
		padding: 14px 20px 0;
		border-bottom: var(--line);
	}

	.cover svg {
		display: block;
		width: 100%;
		max-width: 320px;
		margin: 0 auto;
	}

	.frame {
		fill: var(--surface);
		stroke: var(--ink);
		stroke-width: 2;
	}

	path.frame {
		fill: var(--paper);
	}

	.frame.pane-1 {
		fill: var(--rood);
	}
	.frame.pane-3 {
		fill: var(--blauw);
	}
	.frame.pane-6 {
		fill: var(--oker);
	}
	.frame.pane-8 {
		fill: var(--groen);
	}
	.frame.pane-11 {
		fill: var(--pruim);
	}

	.page {
		max-width: 1040px;
		padding: 20px 20px 0;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}

	.masthead {
		display: flex;
		flex-direction: column;
		gap: 6px;
		padding-bottom: 14px;
		border-bottom: var(--line);
	}

	.columns {
		display: grid;
		gap: 28px;
	}

	.column {
		display: flex;
		flex-direction: column;
		gap: 28px;
		min-width: 0;
	}

	@media (min-width: 1100px) {
		.columns {
			grid-template-columns: minmax(0, 3fr) minmax(0, 2fr);
			gap: 48px;
		}

		.column + .column {
			padding-left: 32px;
			border-left: var(--hairline);
		}
	}

	.notice {
		padding: 16px 18px;
		background: var(--accent);
		color: var(--on-accent);
		display: flex;
		flex-direction: column;
		gap: 4px;
	}

	.notice .from {
		font-size: var(--text-s);
	}

	.notice h2 {
		font-size: var(--text-xl);
		line-height: 1.25;
		font-weight: var(--bold);
	}

	.section-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
		margin-bottom: 4px;
	}

	.section-head h2 {
		font-size: var(--text-xl);
		font-weight: var(--bold);
	}

	.summary {
		display: flex;
		flex-direction: column;
		gap: 3px;
		padding: 12px 0;
		border-bottom: var(--hairline);
		color: inherit;
		text-decoration: none;
	}

	.summary:hover .summary-title,
	.item:hover .summary-title {
		text-decoration: underline;
		text-underline-offset: 3px;
	}

	.summary-title {
		font-size: var(--text-l);
		font-weight: 600;
		line-height: 1.3;
	}

	.item {
		display: flex;
		align-items: center;
		gap: 14px;
		padding: 10px 0;
		color: inherit;
		text-decoration: none;
	}

	.item-icon {
		width: 52px;
		height: 52px;
		flex-shrink: 0;
		border: var(--line);
		background: var(--soft);
		color: var(--ink);
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.item-text {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.end {
		padding: 16px 0 8px;
		border-top: var(--line);
		color: var(--muted);
	}
</style>
