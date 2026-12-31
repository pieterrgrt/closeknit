<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import type { ItemStatus } from '@closeknit/db';
	import { resolve } from '$app/paths';
	import Byline from '#lib/components/Byline.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { itemText } from '#lib/i18n/items.js';
	import RemoveForm from '#lib/components/RemoveForm.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(itemText[data.lang]);
	const typed = $derived(form && 'typed' in form ? form.typed : '');
	const editError = $derived(form && 'editError' in form ? form.editError : null);
	const edit = $derived(form && 'editTyped' in form ? form.editTyped : null);
	const statuses: ItemStatus[] = ['available', 'reserved', 'lent', 'gone'];
</script>

<GroupScreen {data} title={data.item.title}>
	<a class="back" href={resolve(`/(groep)/uitleen${data.query}`)}>{t.back}</a>

	<article>
		<h1>{data.item.title}</h1>
		<p class="tags">
			<span class="tag">{t.kindTags[data.item.kind]}</span>
			<span class="tag">{t.statuses[data.item.status]}</span>
		</p>
		<Byline
			lang={data.lang}
			author={data.item.author}
			when={data.item.when}
			at={data.item.createdAt}
			edited={data.item.edited}
		/>
		{#if data.item.returnBy && (data.item.mine || data.item.requested)}
			<p class="return">
				{t.returnBy}
				<time datetime={data.item.returnBy}>{data.item.returnWhen}</time>
				{#if data.item.returnState}
					<span class="tag">{t.returnStates[data.item.returnState]}</span>
				{/if}
			</p>
		{/if}
		{#if data.item.description}<p class="text">{data.item.description}</p>{/if}
	</article>

	{#if form?.error}<p class="error" role="alert">{t.errors[form.error]}</p>{/if}

	{#if data.item.mine}
		<details open={!!editError}>
			<summary>{t.edit}</summary>
			<form method="POST" action="{data.actionQuery}/edit">
				{#if editError}<p class="error" role="alert">{t.errors[editError]}</p>{/if}
				<div class="input">
					<label for="edit-item-title">{t.itemTitle}</label>
					<input
						id="edit-item-title"
						name="title"
						class="field"
						required
						maxlength={LIMITS.itemTitle}
						value={edit?.title ?? data.item.title}
						autocomplete="off"
					/>
				</div>
				<div class="input">
					<label for="edit-item-description"
						>{t.description} <span class="hint">({t.optional})</span></label
					>
					<textarea
						id="edit-item-description"
						name="description"
						class="field"
						rows="3"
						maxlength={LIMITS.itemDescription}
						value={edit?.description ?? data.item.description}></textarea>
				</div>
				<button type="submit" class="btn btn-primary">{t.save}</button>
			</form>
		</details>
		<form method="POST" action="{data.actionQuery}/status">
			<label for="item-status">{t.status}</label>
			<select
				id="item-status"
				name="status"
				class="field"
				value={data.item.status}
				aria-describedby="item-status-hint"
			>
				{#each statuses as status (status)}
					<option value={status}>{t.statuses[status]}</option>
				{/each}
			</select>
			<p class="hint" id="item-status-hint">{t.statusHint}</p>
			<div class="input">
				<label for="item-return-by">{t.returnBy} <span class="hint">({t.optional})</span></label>
				<input
					id="item-return-by"
					name="return_by"
					type="date"
					class="field"
					value={data.item.returnBy ?? ''}
				/>
			</div>
			<button type="submit" class="btn">{t.save}</button>
		</form>
		<section class="part" aria-labelledby="requests-heading">
			<h2 id="requests-heading">{t.requests}</h2>
			{#if data.requests.length}
				<ul class="requests">
					{#each data.requests as request (request.id)}
						<li>
							<Byline
								lang={data.lang}
								author={request.author}
								when={request.when}
								at={request.createdAt}
							/>
							{#if request.message}<p class="text">{request.message}</p>{/if}
						</li>
					{/each}
				</ul>
			{:else}
				<p class="hint">{t.noRequests}</p>
			{/if}
		</section>
	{:else if data.item.requested}
		<form method="POST" action="{data.actionQuery}/withdraw">
			<p>{t.asked}</p>
			{#if data.requests[0]?.message}<p class="text">{data.requests[0].message}</p>{/if}
			<button type="submit" class="btn">{t.withdraw}</button>
		</form>
	{:else if !data.item.ownerActive}
		<p class="hint">{t.ownerLeft}</p>
	{:else if data.item.status === 'available'}
		<form method="POST" action="{data.actionQuery}/ask">
			<h2>{t.ask[data.item.kind]}</h2>
			<label for="item-message">{t.message} <span class="hint">({t.optional})</span></label>
			<textarea
				id="item-message"
				name="message"
				class="field"
				rows="2"
				maxlength={LIMITS.itemMessage}
				aria-describedby="item-message-hint"
				value={typed}></textarea>
			<p class="hint" id="item-message-hint">{t.askHint}</p>
			<button type="submit" class="btn btn-primary">{t.send}</button>
		</form>
	{/if}

	{#if data.item.removable}
		{#if data.item.mine}
			<details>
				<summary>{t.removeItem}</summary>
				<form method="POST" action="{data.actionQuery}/remove">
					<p>{t.removeWarning}</p>
					<button type="submit" class="btn">{t.remove}</button>
				</form>
			</details>
		{:else}
			<RemoveForm
				lang={data.lang}
				action="{data.actionQuery}/remove"
				label={t.removeItem}
				id={data.item.id}
				warning={t.removeWarning}
				failed={form}
			/>
		{/if}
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

	.tags {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
	}

	.text {
		color: var(--body);
		white-space: pre-wrap;
		overflow-wrap: anywhere;
	}

	.return {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
	}

	.requests {
		list-style: none;
		margin: 0;
		padding: 0 0 0 14px;
		border-left: 2px solid var(--rule);
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
</style>
