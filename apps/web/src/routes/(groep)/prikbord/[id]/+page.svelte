<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Byline from '#lib/components/Byline.svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Reactions from '#lib/components/Reactions.svelte';
	import RemoveForm from '#lib/components/RemoveForm.svelte';
	import ReportForm from '#lib/components/ReportForm.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { boardText } from '#lib/i18n/board.js';
	import { reportText } from '#lib/i18n/reports.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(boardText[data.lang]);
	const typed = $derived(form && 'typed' in form ? form.typed : '');
	const r = $derived(reportText[data.lang]);
	const reactError = $derived(form && 'reactError' in form ? form.reactError : null);
	const reportAction = $derived(`${data.actionQuery}/report`);
	const reported = $derived(form && 'reported' in form ? form.reported : null);
	const reportError = (target: string) =>
		form && 'reportError' in form && form.target === target ? form.reportError : null;
	const editError = $derived(form && 'editError' in form ? form.editError : null);
	const edit = $derived(form && 'editTyped' in form ? form.editTyped : null);
	const commentError = (target: string) =>
		form && 'editCommentError' in form && form.target === target ? form.editCommentError : null;
	const commentEdit = (target: string) =>
		form && 'editCommentTyped' in form && form.target === target ? form.editCommentTyped : null;
</script>

<GroupScreen {data} title={data.post.title}>
	<a class="back" href={resolve(`/(groep)/prikbord${data.query}`)}>{t.back}</a>

	<article>
		{#if data.post.pinned}
			<p class="pin"><Icon name="pin" size={14} /> {t.pinned}</p>
		{/if}
		{#if data.post.urgent}<p class="urgent">{t.urgent}</p>{/if}
		<h1>{data.post.title}</h1>
		<Byline
			lang={data.lang}
			author={data.post.author}
			when={data.post.when}
			at={data.post.createdAt}
			floor={data.post.subgroup}
			edited={data.post.edited}
		/>
		{#if data.post.body}<p class="text">{data.post.body}</p>{/if}
		<Reactions
			lang={data.lang}
			action="{data.actionQuery}/react"
			id={data.post.id}
			reactions={data.post.reactions}
			error={reactError}
		/>
		{#if !data.post.mine}
			<ReportForm
				lang={data.lang}
				action={reportAction}
				label={r.reportPost}
				error={reportError('post')}
				sent={reported === 'post'}
			/>
		{/if}
	</article>

	{#if form?.error === 'notAllowed'}
		<p class="error" role="alert">{t.errors.notAllowed}</p>
	{/if}

	{#if data.isAdmin || data.post.removable}
		<div class="manage">
			{#if data.isAdmin}
				<form method="POST" action="{data.actionQuery}/pin">
					<input type="hidden" name="pinned" value={data.post.pinned ? 'false' : 'true'} />
					<button type="submit" class="btn">{data.post.pinned ? t.unpin : t.pin}</button>
				</form>
			{/if}
			{#if data.post.mine}
				<details open={!!editError}>
					<summary>{t.edit}</summary>
					<form method="POST" action="{data.actionQuery}/edit">
						{#if editError}<p class="error" role="alert">{t.errors[editError]}</p>{/if}
						<div class="input">
							<label for="edit-post-title">{t.postTitle}</label>
							<input
								id="edit-post-title"
								name="title"
								class="field"
								required
								maxlength={LIMITS.postTitle}
								value={edit?.title ?? data.post.title}
								autocomplete="off"
							/>
						</div>
						<div class="input">
							<label for="edit-post-body"
								>{t.postBody} <span class="hint">({t.optional})</span></label
							>
							<textarea
								id="edit-post-body"
								name="body"
								class="field"
								rows="4"
								maxlength={LIMITS.postBody}
								value={edit?.body ?? data.post.body}></textarea>
						</div>
						<button type="submit" class="btn btn-primary">{t.save}</button>
					</form>
				</details>
			{/if}
			{#if data.post.mine}
				<details>
					<summary>{t.removePost}</summary>
					<form method="POST" action="{data.actionQuery}/remove">
						<p>{t.removePostWarning}</p>
						<button type="submit" class="btn">{t.remove}</button>
					</form>
				</details>
			{:else if data.post.removable}
				<RemoveForm
					lang={data.lang}
					action="{data.actionQuery}/remove"
					label={t.removePost}
					id={data.post.id}
					warning={t.removePostWarning}
					failed={form}
				/>
			{/if}
		</div>
	{/if}

	<section class="part" aria-labelledby="comments-heading">
		<h2 id="comments-heading">{t.comments}</h2>
		{#if data.comments.length}
			<ul class="comments">
				{#each data.comments as comment (comment.id)}
					{@const error = commentError(comment.id)}
					{@const editedBody = commentEdit(comment.id)}
					<li>
						<Byline
							lang={data.lang}
							author={comment.author}
							when={comment.when}
							at={comment.createdAt}
							edited={comment.edited}
						/>
						<p class="text">{comment.body}</p>
						{#if !comment.mine}
							<ReportForm
								lang={data.lang}
								action={reportAction}
								label={r.reportComment(comment.author.name ?? t.noName)}
								subjectId={comment.id}
								error={reportError(comment.id)}
								sent={reported === comment.id}
							/>
						{/if}
						{#if comment.mine}
							<div class="manage">
								<details open={!!error}>
									<summary>{t.edit}</summary>
									<form method="POST" action="{data.actionQuery}/editComment">
										<input type="hidden" name="id" value={comment.id} />
										{#if error}<p class="error" role="alert">{t.errors[error]}</p>{/if}
										<div class="input">
											<label for="edit-comment-{comment.id}">{t.editReply}</label>
											<textarea
												id="edit-comment-{comment.id}"
												name="body"
												class="field"
												rows="3"
												required
												maxlength={LIMITS.comment}
												value={editedBody ?? comment.body}></textarea>
										</div>
										<button type="submit" class="btn btn-primary">{t.save}</button>
									</form>
								</details>
								<form method="POST" action="{data.actionQuery}/removeComment">
									<input type="hidden" name="id" value={comment.id} />
									<button
										type="submit"
										class="link"
										aria-label={t.removeComment(comment.author.name ?? t.noName)}>{t.remove}</button
									>
								</form>
							</div>
						{:else if comment.removable}
							<RemoveForm
								lang={data.lang}
								action="{data.actionQuery}/removeComment"
								label={t.removeComment(comment.author.name ?? t.noName)}
								id={comment.id}
								failed={form}
							/>
						{/if}
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{t.noComments}</p>
		{/if}

		<form method="POST" action="{data.actionQuery}/comment">
			{#if form?.error && form.error !== 'notAllowed'}
				<p class="error" role="alert">{t.errors[form.error]}</p>
			{/if}
			<label for="reply">{t.reply}</label>
			<textarea
				id="reply"
				name="body"
				class="field"
				rows="3"
				required
				maxlength={LIMITS.comment}
				value={typed}></textarea>
			<button type="submit" class="btn btn-primary">{t.publish}</button>
		</form>
	</section>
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

	.text {
		color: var(--body);
		white-space: pre-wrap;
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

	.comments .link {
		align-self: flex-start;
	}

	.comments {
		list-style: none;
		margin: 0;
		padding: 0 0 0 14px;
		border-left: 2px solid var(--rule);
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
</style>
