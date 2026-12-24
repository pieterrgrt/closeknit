<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import Icon from '#lib/components/Icon.svelte';
	import { demoData, type Post, type SubgroupId } from '#lib/demo/data.js';
	import { joinNames } from '#lib/demo/format.js';
	import { demoFor } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(demoText[lang]);
	const content = $derived(demoData[lang]);
	const demo = $derived(demoFor(lang));

	let filter = $state<SubgroupId | 'alles'>('alles');
	let writing = $state(false);
	let title = $state('');
	let body = $state('');
	let open = $state<Record<string, boolean>>({});
	let replies = $state<Record<string, string>>({});

	const visible = $derived(
		demo.posts.filter((p) => p.pinned || filter === 'alles' || p.subgroup === filter)
	);

	function publish(event: SubmitEvent) {
		event.preventDefault();
		if (!title.trim()) return;
		demo.posts.splice(1, 0, {
			id: `nieuw-${Date.now()}`,
			author: content.me.name,
			unit: content.me.unit,
			when: t.board.justNow,
			subgroup: filter === 'alles' ? 'gebouw' : filter,
			title: title.trim(),
			body: body.trim(),
			liked: [],
			comments: []
		});
		title = '';
		body = '';
		writing = false;
	}

	function toggleLike(post: Post) {
		const stored = demo.posts.find((p) => p.id === post.id);
		if (!stored) return;
		const me = content.me.name;
		const i = stored.liked.indexOf(me);
		if (i === -1) stored.liked.unshift(me);
		else stored.liked.splice(i, 1);
	}

	function reply(event: SubmitEvent, post: Post) {
		event.preventDefault();
		const text = (replies[post.id] ?? '').trim();
		const stored = demo.posts.find((p) => p.id === post.id);
		if (!text || !stored) return;
		stored.comments.push({ author: content.me.name, body: text });
		replies[post.id] = '';
	}

	function likedLine(names: string[]): string {
		const me = content.me.name;
		const sorted = names.includes(me) ? [me, ...names.filter((n) => n !== me)] : names;
		const line = joinNames(sorted, lang);
		return t.board.liked(line, sorted.length === 1 && sorted[0] !== me);
	}
</script>

<svelte:head>
	<title>{t.board.title(content.group.name)}</title>
</svelte:head>

<div class="page">
	<header class="head">
		<h1>{t.board.heading}</h1>
		<div class="filters" role="group" aria-label={t.filter}>
			<button
				type="button"
				class="chip"
				aria-pressed={filter === 'alles'}
				onclick={() => (filter = 'alles')}>{t.all}</button
			>
			{#each content.subgroups as sub (sub.id)}
				<button
					type="button"
					class="chip"
					aria-pressed={filter === sub.id}
					onclick={() => (filter = sub.id)}>{sub.name}</button
				>
			{/each}
		</div>
	</header>

	{#if writing}
		<form class="compose" onsubmit={publish}>
			<label for="post-title" class="visually-hidden">{t.board.composeTitle}</label>
			<input
				id="post-title"
				class="field"
				placeholder={t.board.composeTitlePlaceholder}
				bind:value={title}
				maxlength="120"
			/>
			<label for="post-body" class="visually-hidden">{t.board.composeBody}</label>
			<textarea
				id="post-body"
				class="field"
				rows="3"
				placeholder={t.board.composeBodyPlaceholder}
				bind:value={body}></textarea>
			<div class="compose-actions">
				<button type="submit" class="btn btn-primary btn-small" disabled={!title.trim()}
					>{t.board.publish}</button
				>
				<button type="button" class="btn btn-small" onclick={() => (writing = false)}
					>{t.board.cancel}</button
				>
			</div>
		</form>
	{:else}
		<button type="button" class="prompt" onclick={() => (writing = true)}>
			{t.board.prompt}
		</button>
	{/if}

	{#each visible as post (post.id)}
		<article class="post" class:pinned={post.pinned}>
			{#if post.pinned}
				<p class="pin"><Icon name="pin" size={14} /> {t.board.pinned}</p>
			{:else}
				<div class="byline">
					<span class="avatar" aria-hidden="true">{post.author[0]}</span>
					<span class="who">
						<span class="name">{post.author}</span>
						<span class="meta">{post.unit} · {post.when}</span>
					</span>
				</div>
			{/if}

			<h2>{post.title}</h2>
			{#if post.photo}
				<div class="photo" role="img" aria-label={t.board.photo(post.photo)}>
					<span>{t.board.photoTag(post.photo)}</span>
				</div>
			{/if}
			{#if post.body}
				<p class="text">{post.body}</p>
			{/if}

			{#if post.pinned}
				<p class="meta">{post.author} · {post.unit} · {post.when}</p>
			{:else}
				{#if post.liked.length}
					<p class="meta">{likedLine(post.liked)}</p>
				{/if}

				<div class="actions">
					<button
						type="button"
						class="action"
						aria-pressed={post.liked.includes(content.me.name)}
						onclick={() => toggleLike(post)}
					>
						<Icon name="heart" size={18} />
						{t.board.like}
					</button>
					<button
						type="button"
						class="action"
						aria-expanded={!!open[post.id]}
						onclick={() => (open[post.id] = !open[post.id])}
					>
						<Icon name="chat" size={18} />
						{t.replies(post.comments.length)}
					</button>
				</div>

				{#if open[post.id]}
					<div class="thread">
						{#each post.comments as comment, i (i)}
							<p><span class="name">{comment.author}</span> {comment.body}</p>
						{/each}
						<form class="reply" onsubmit={(e) => reply(e, post)}>
							<label class="visually-hidden" for={`reply-${post.id}`}>{t.board.replyLabel}</label>
							<input
								id={`reply-${post.id}`}
								class="field"
								placeholder={t.board.replyPlaceholder}
								bind:value={replies[post.id]}
							/>
							<button type="submit" class="btn btn-small">{t.board.publish}</button>
						</form>
					</div>
				{/if}
			{/if}
		</article>
	{/each}

	<p class="end">{t.board.end}</p>
</div>

<style>
	.page {
		max-width: 680px;
		padding: 22px 20px 0;
		display: flex;
		flex-direction: column;
		gap: 20px;
	}

	.head {
		display: flex;
		flex-direction: column;
		gap: 14px;
		padding-bottom: 14px;
		border-bottom: var(--line);
	}

	.filters {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.prompt {
		min-height: 52px;
		padding: 0 16px;
		border: var(--line);
		background: var(--surface);
		color: var(--muted);
		text-align: left;
		cursor: text;
	}

	.compose {
		display: flex;
		flex-direction: column;
		gap: 10px;
	}

	.compose-actions,
	.actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.post {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding-bottom: 20px;
		border-bottom: var(--hairline);
	}

	.post.pinned {
		padding: 16px 18px;
		border: var(--line);
		background: var(--soft);
	}

	.pin {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: var(--text-s);
		color: var(--body);
	}

	.byline {
		display: flex;
		align-items: center;
		gap: 10px;
	}

	.avatar {
		width: 36px;
		height: 36px;
		border: var(--line);
		background: var(--surface);
		display: flex;
		align-items: center;
		justify-content: center;
		font-weight: var(--bold);
	}

	.who {
		display: flex;
		flex-direction: column;
		line-height: 1.3;
	}

	.name {
		font-weight: 600;
	}

	.photo {
		height: 180px;
		border: var(--line);
		background: var(--surface);
		display: flex;
		align-items: center;
		justify-content: center;
		color: var(--muted);
		font-size: var(--text-s);
	}

	.text {
		color: var(--body);
	}

	.action {
		min-height: var(--tap);
		padding: 0 4px;
		border: 0;
		background: none;
		color: var(--body);
		display: inline-flex;
		align-items: center;
		gap: 6px;
		cursor: pointer;
	}

	.action[aria-pressed='true'] {
		color: var(--accent);
		font-weight: 600;
	}

	.thread {
		display: flex;
		flex-direction: column;
		gap: 10px;
		padding-left: 14px;
		border-left: 2px solid var(--rule);
	}

	.thread p {
		color: var(--body);
		font-size: 0.9375rem;
	}

	.reply {
		display: flex;
		gap: 8px;
	}

	.end {
		color: var(--muted);
	}
</style>
