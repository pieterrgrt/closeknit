<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { onMount, tick } from 'svelte';
	import { enhance } from '$app/forms';
	import { invalidateAll } from '$app/navigation';
	import { resolve } from '$app/paths';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import NewMark from '#lib/components/NewMark.svelte';
	import Reactions from '#lib/components/Reactions.svelte';
	import RemoveForm from '#lib/components/RemoveForm.svelte';
	import ReportForm from '#lib/components/ReportForm.svelte';
	import Search from '#lib/components/Search.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { boardText } from '#lib/i18n/board.js';
	import { chatText } from '#lib/i18n/chat.js';
	import { reportText } from '#lib/i18n/reports.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(chatText[data.lang]);
	const b = $derived(boardText[data.lang]);
	const r = $derived(reportText[data.lang]);
	// Back to the same page of the chat, so the answer is next to the message.
	const samePage = $derived(`${data.actionQuery}${data.before ? `before=${data.before}&` : ''}`);
	const reportAction = $derived(`${samePage}/report`);
	const reactAction = $derived(`${samePage}/react`);
	const reactError = (id: string) =>
		form && 'reactError' in form && form.target === id ? form.reactError : null;
	const reported = $derived(form && 'reported' in form ? form.reported : null);
	const reportError = (id: string) =>
		form && 'reportError' in form && form.target === id ? form.reportError : null;
	const editError = (id: string) =>
		form && 'editError' in form && form.target === id ? form.editError : null;
	const editBody = (id: string) =>
		form && 'editTyped' in form && form.target === id ? form.editTyped : null;
	const name = $derived(data.floorName ?? t.wholeGroup);
	const here = $derived(resolve('/(groep)/chat/[kanaal]', { kanaal: data.kanaal }));
	const query = (extra: string) => {
		const q = [data.query.slice(1), data.q && `q=${encodeURIComponent(data.q)}`, extra]
			.filter(Boolean)
			.join('&');
		return q ? `?${q}` : '';
	};
	const hidden = $derived({
		...(data.query ? { lang: data.lang } : {})
	});
	/** The page of a message in its own channel; its id is the anchor there. */
	const hitHref = (hit: (typeof data.results)[number]) =>
		resolve('/(groep)/chat/[kanaal]', { kanaal: hit.kanaal }) + data.query + `#message-${hit.id}`;

	let end: HTMLElement | undefined = $state();
	const toEnd = async () => {
		await tick();
		end?.scrollIntoView({ block: 'end' });
	};

	onMount(() => {
		// After reporting or editing, the answer stands with the message, not at the end.
		const target = form && 'target' in form ? form.target : reported;
		const anchor = target ? `message-${target}` : location.hash.slice(1);
		const message = anchor && document.getElementById(anchor);
		if (message) message.scrollIntoView({ block: 'start' });
		if (!data.firstPage) return;
		if (!message && !data.q) toEnd();
		// New messages from the neighbours, while the page is in view; not while searching.
		const timer = setInterval(() => {
			if (document.visibilityState === 'visible' && !data.q) invalidateAll();
		}, 15_000);
		return () => clearInterval(timer);
	});
</script>

<!-- resolve() takes no query with a route that has a parameter, so it comes after it. -->
<!-- eslint-disable svelte/no-navigation-without-resolve -->
<GroupScreen {data} title="{name} · {t.title}">
	<a class="back" href={resolve(`/(groep)/chat${data.query}`)}>{t.back}</a>
	<h1>{name}</h1>
	<p class="hint">{data.floorName ? t.floorNote : t.wholeGroupNote}</p>

	<Search
		id="chat-search"
		label={t.search}
		submit={t.searchButton}
		value={data.q}
		max={LIMITS.search}
		{hidden}
	/>

	{#if data.q}
		<p><a href={here + data.query}>{t.clearSearch}</a></p>
		{#if data.results.length}
			<ol class="messages results" aria-label={t.search}>
				{#each data.results as hit (hit.id)}
					<li class="message">
						<p class="meta">
							<span class="name">{hit.mine ? t.you : (hit.author.name ?? b.noName)}</span>
							{#if !hit.mine && hit.author.unit}· {b.unitShort(hit.author.unit)}{/if}
							· <time datetime={hit.createdAt.toISOString()}>{hit.when}</time>
							· {hit.channel ?? t.wholeGroup}
						</p>
						<p class="bubble">
							<a href={hitHref(hit)}>{hit.body}</a>
						</p>
					</li>
				{/each}
			</ol>
		{:else}
			<p class="hint">{t.noSearchResults(data.q)}</p>
		{/if}
		{#if data.next}
			<a class="older" href={here + query(`before=${data.next}`)}>{t.older}</a>
		{/if}
		{#if !data.firstPage}
			<a href={here + query('')}>{t.newest}</a>
		{/if}
	{:else}
		{#if data.next}
			<a class="older" href={here + query(`before=${data.next}`)}>{t.older}</a>
		{/if}

		{#if data.messages.length}
			<ol class="messages" aria-label={name}>
				{#each data.messages as message (message.id)}
					{@const error = editError(message.id)}
					<li id="message-{message.id}" class="message" class:mine={message.mine}>
						<p class="meta">
							<span class="name">{message.mine ? t.you : (message.author.name ?? b.noName)}</span>
							{#if !message.mine && message.author.unit}· {b.unitShort(message.author.unit)}{/if}
							· <time datetime={message.createdAt.toISOString()}>{message.when}</time>
							{#if message.edited}· {t.edited(message.edited)}{/if}
							<NewMark
								lang={data.lang}
								since={data.since}
								at={message.createdAt}
								mine={message.mine}
							/>
						</p>
						<p class="bubble">{message.body}</p>
						<Reactions
							lang={data.lang}
							action={reactAction}
							id={message.id}
							reactions={message.reactions}
							error={reactError(message.id)}
						/>
						{#if !message.mine}
							<ReportForm
								lang={data.lang}
								action={reportAction}
								label={r.reportMessage(message.author.name ?? b.noName)}
								subjectId={message.id}
								note={data.floorName ? r.reportFloorLead : null}
								error={reportError(message.id)}
								sent={reported === message.id}
							/>
						{/if}
						{#if message.mine}
							<div class="manage">
								<details open={!!error}>
									<summary>{t.edit}</summary>
									<form method="POST" action="{samePage}/edit">
										<input type="hidden" name="id" value={message.id} />
										{#if error}<p class="error" role="alert">{t.errors[error]}</p>{/if}
										<div class="input">
											<label for="edit-message-{message.id}">{t.editMessage}</label>
											<textarea
												id="edit-message-{message.id}"
												name="body"
												class="field"
												rows="2"
												required
												maxlength={LIMITS.chatMessage}
												value={editBody(message.id) ?? message.body}></textarea>
										</div>
										<button type="submit" class="btn btn-primary">{t.save}</button>
									</form>
								</details>
								<form method="POST" action="{data.actionQuery}/remove">
									<input type="hidden" name="id" value={message.id} />
									<button type="submit" class="link" aria-label={t.removeOwn}>{b.remove}</button>
								</form>
							</div>
						{:else if message.removable}
							<RemoveForm
								lang={data.lang}
								action="{samePage}/remove"
								label={t.remove(message.author.name ?? b.noName)}
								id={message.id}
								failed={form}
							/>
						{/if}
					</li>
				{/each}
			</ol>
		{:else}
			<p class="hint">{t.empty}</p>
		{/if}

		{#if !data.firstPage}
			<a href={here + data.query}>{t.newest}</a>
		{:else}
			<form
				class="composer"
				method="POST"
				action="{data.actionQuery}/send"
				use:enhance={({ formElement }) =>
					async ({ result, update }) => {
						await update();
						// Sent: the action redirects, and a redirect leaves the form as it was.
						if (result.type === 'redirect') formElement.reset();
						await toEnd();
					}}
			>
				{#if form?.error}<p class="error" role="alert">{t.errors[form.error]}</p>{/if}
				<label for="chat-body" class="visually-hidden">{t.message(name)}</label>
				<textarea
					id="chat-body"
					name="body"
					class="field"
					rows="2"
					required
					maxlength={LIMITS.chatMessage}
					placeholder={t.message(name)}
					value={form && 'typed' in form ? form.typed : ''}></textarea>
				<button type="submit" class="btn btn-primary send">
					<Icon name="send" size={20} />
					{t.send}
				</button>
			</form>
		{/if}
	{/if}
	<span bind:this={end}></span>
</GroupScreen>

<!-- eslint-enable svelte/no-navigation-without-resolve -->

<style>
	.back,
	.older {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		align-self: flex-start;
	}

	.messages {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	.message {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 4px;
		max-width: 88%;
	}

	.message.mine {
		align-self: flex-end;
		align-items: flex-end;
	}

	.meta {
		font-size: var(--text-s);
		color: var(--muted);
		overflow-wrap: anywhere;
	}

	.name {
		font-weight: 600;
		color: var(--ink);
	}

	.bubble {
		padding: 10px 14px;
		border: var(--line);
		background: var(--surface);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.results .bubble a {
		color: var(--ink);
	}

	.mine .meta {
		text-align: end;
	}

	.mine .bubble {
		background: var(--soft);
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

	.composer {
		position: sticky;
		bottom: 0;
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding: 12px 0;
		background: var(--paper);
		border-top: var(--line);
	}

	.composer textarea {
		resize: vertical;
	}

	.send {
		align-self: flex-end;
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
</style>
