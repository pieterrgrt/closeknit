<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Byline from '#lib/components/Byline.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import NewMark from '#lib/components/NewMark.svelte';
	import Reactions from '#lib/components/Reactions.svelte';
	import Search from '#lib/components/Search.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { boardText } from '#lib/i18n/board.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(boardText[data.lang]);

	/** This page with another floor or page, keeping the language and the search. */
	const board = (extra: string): '' | `?${string}` => {
		const query = [data.query.slice(1), data.q && `q=${encodeURIComponent(data.q)}`, extra]
			.filter(Boolean)
			.join('&');
		return query ? `?${query}` : '';
	};
	const floorQuery = $derived(data.floor ? `floor=${data.floor}` : '');
	/** Back to this page of the board after a reaction. */
	const reactAction = $derived(
		`${data.actionQuery}${[
			floorQuery,
			data.q && `q=${encodeURIComponent(data.q)}`,
			data.before && `before=${data.before}`
		]
			.filter(Boolean)
			.map((part) => `${part}&`)
			.join('')}/react`
	);
	/** The answer to the form for a new message, not to a reaction. */
	const posted = $derived(form && 'typed' in form ? form : null);
	const reactError = (id: string) =>
		form && 'reactError' in form && form.target === id ? form.reactError : null;
	const hidden = $derived({
		...(data.floor ? { floor: data.floor } : {}),
		...(data.query ? { lang: data.lang } : {})
	});
</script>

<!-- resolve() takes no query with a route that has a parameter, so it comes after it. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
{#snippet message(post: (typeof data.posts)[number])}
	<li class="post" class:pinned={post.pinned}>
		{#if post.pinned}
			<p class="pin"><Icon name="pin" size={14} /> {t.pinned}</p>
		{/if}
		{#if post.urgent}<p class="urgent">{t.urgent}</p>{/if}
		<h2>
			<a href={resolve('/(groep)/prikbord/[id]', { id: post.id }) + data.query}>{post.title}</a>
			<NewMark lang={data.lang} since={data.since} at={post.createdAt} mine={post.mine} />
		</h2>
		{#if post.body}<p class="text">{post.body}</p>{/if}
		<Byline
			lang={data.lang}
			author={post.author}
			when={post.when}
			at={post.createdAt}
			floor={post.subgroup}
			edited={post.edited}
		/>
		<Reactions
			lang={data.lang}
			action={reactAction}
			id={post.id}
			reactions={post.reactions}
			error={reactError(post.id)}
		/>
		<a class="replies" href={resolve('/(groep)/prikbord/[id]', { id: post.id }) + data.query}>
			<Icon name="chat" size={18} />
			{t.replies(post.commentCount)}
			<span class="visually-hidden">{t.repliesLabel(post.title)}</span>
		</a>
	</li>
{/snippet}
<!-- eslint-enable svelte/no-navigation-without-resolve -->

<GroupScreen {data} title={t.title}>
	<h1>{t.title}</h1>

	<details open={!!posted?.error}>
		<summary>{t.write}</summary>
		<form method="POST" action="{data.actionQuery}/post">
			{#if posted?.error}<p class="error" role="alert">{t.errors[posted.error]}</p>{/if}
			<div class="input">
				<label for="post-title">{t.postTitle}</label>
				<input
					id="post-title"
					name="title"
					class="field"
					required
					maxlength={LIMITS.postTitle}
					value={posted?.typed?.title ?? ''}
					autocomplete="off"
				/>
			</div>
			<div class="input">
				<label for="post-body">{t.postBody} <span class="hint">({t.optional})</span></label>
				<textarea
					id="post-body"
					name="body"
					class="field"
					rows="4"
					maxlength={LIMITS.postBody}
					value={posted?.typed?.body ?? ''}></textarea>
			</div>
			{#if data.floors.length}
				<div class="input">
					<label for="post-floor">{t.audience}</label>
					<select
						id="post-floor"
						name="floor"
						class="field"
						aria-describedby="post-floor-hint"
						value={posted?.typed?.floor ?? data.floor ?? ''}
					>
						<option value="">{t.everyone}</option>
						{#each data.floors as floor (floor.id)}
							<option value={floor.id}>{floor.name}</option>
						{/each}
					</select>
					<p class="hint" id="post-floor-hint">{t.audienceHint}</p>
				</div>
			{/if}
			<div class="input">
				<label class="check">
					<input
						type="checkbox"
						name="urgent"
						checked={posted?.typed?.urgent ?? false}
						aria-describedby="post-urgent-hint"
					/>
					<span>{t.urgentLabel}</span>
				</label>
				<p class="hint" id="post-urgent-hint">{t.urgentHint}</p>
			</div>
			<button type="submit" class="btn btn-primary">{t.publish}</button>
		</form>
	</details>

	{#if data.floors.length}
		<nav class="filters" aria-label={t.filter}>
			<a
				class="chip"
				href={resolve(`/(groep)/prikbord${board('')}`)}
				aria-current={data.floor ? undefined : 'true'}>{t.all}</a
			>
			{#each data.floors as floor (floor.id)}
				<a
					class="chip"
					href={resolve(`/(groep)/prikbord${board(`floor=${floor.id}`)}`)}
					aria-current={data.floor === floor.id ? 'true' : undefined}>{floor.name}</a
				>
			{/each}
		</nav>
	{/if}

	<Search
		id="board-search"
		label={t.search}
		submit={t.searchButton}
		value={data.q}
		max={LIMITS.search}
		{hidden}
	/>

	{#if data.pinned.length || data.posts.length}
		<ul class="posts" aria-label={t.title}>
			{#each data.pinned as post (post.id)}{@render message(post)}{/each}
			{#each data.posts as post (post.id)}{@render message(post)}{/each}
		</ul>
	{/if}
	{#if data.firstPage && !data.posts.length}
		{#if data.q}
			{#if !data.pinned.length}<p class="hint">{t.noSearchResults}</p>{/if}
		{:else if data.floor || !data.pinned.length}
			<p class="hint">{data.floor ? t.emptyFloor : t.empty}</p>
		{/if}
	{/if}

	{#if data.next}
		<a
			class="btn"
			href={resolve(
				`/(groep)/prikbord${board([floorQuery, `before=${data.next}`].filter(Boolean).join('&'))}`
			)}>{t.older}</a
		>
	{/if}
	{#if !data.firstPage}
		<a href={resolve(`/(groep)/prikbord${board(floorQuery)}`)}>{t.newest}</a>
	{/if}
</GroupScreen>

<style>
	details[open] summary {
		margin-bottom: 8px;
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.posts {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.post {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-bottom: 12px;
		border-bottom: var(--hairline);
	}

	.post.pinned {
		padding: 16px 18px 8px;
		border: var(--line);
		background: var(--soft);
	}

	.urgent {
		align-self: flex-start;
		padding: 2px 8px;
		border: var(--line);
		font-size: var(--text-s);
		font-weight: 700;
		color: var(--ink);
	}

	.pin {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: var(--text-s);
		color: var(--body);
	}

	h2 a {
		color: var(--ink);
		text-decoration: none;
	}

	h2 a:hover {
		text-decoration: underline;
	}

	.text {
		color: var(--body);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
		display: -webkit-box;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 8;
		line-clamp: 8;
		overflow: hidden;
	}

	.replies {
		align-self: flex-start;
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		gap: 6px;
		color: var(--body);
		text-decoration: none;
	}

	.replies:hover {
		text-decoration: underline;
	}
</style>
