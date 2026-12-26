<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The home page of a group: how many members, your floor, and managing the floors. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { LIMITS } from '#lib/group-input.js';
	import { exportText } from '#lib/i18n/export.js';
	import { groupText } from '#lib/i18n/groups.js';
	import type { PageProps } from '../../routes/$types';

	let {
		data,
		form
	}: { data: Extract<PageProps['data'], { home: false }>; form: PageProps['form'] } = $props();
	const t = $derived(groupText[data.lang]);
	const et = $derived(exportText[data.lang]);
</script>

<GroupScreen {data} title={t.navHome}>
	<h1>{data.groupName}</h1>
	<p class="lead">
		{t.memberCount(data.memberCount)}
		{#if data.pendingCount}
			· <a href={resolve(`/(groep)/leden${data.query}`)}>{t.pendingCount(data.pendingCount)}</a>
		{/if}
	</p>
	{#if form?.error}<p class="error" role="alert">{t.errors[form.error]}</p>{/if}

	<section class="part" aria-labelledby="events-heading">
		<div class="section-head">
			<h2 id="events-heading">{t.eventsHeading}</h2>
			<a href={resolve(`/(groep)/agenda${data.query}`)}>{t.seeAll}</a>
		</div>
		{#if data.events.length}
			<ul class="home-list">
				{#each data.events as event (event.id)}
					<li>
						<!-- resolve() takes no query with a route that has a parameter. -->
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={resolve('/(groep)/agenda/[id]', { id: event.id }) + data.query}
							>{event.title}</a
						>
						<p class="meta">
							<time datetime={event.startsAt}>{event.when}</time>
							{#if event.location}· {event.location}{/if}
							{#if event.floor}· {t.forFloor(event.floor)}{/if}
						</p>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{t.noEvents}</p>
		{/if}
	</section>

	<section class="part" aria-labelledby="board-heading">
		<div class="section-head">
			<h2 id="board-heading">{t.boardHeading}</h2>
			<a href={resolve(`/(groep)/prikbord${data.query}`)}>{t.seeAll}</a>
		</div>
		{#if data.posts.length}
			<ul class="home-list">
				{#each data.posts as post (post.id)}
					<li>
						<!-- resolve() takes no query with a route that has a parameter. -->
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={resolve('/(groep)/prikbord/[id]', { id: post.id }) + data.query}
							>{post.title}</a
						>
						<p class="meta">
							<time datetime={post.createdAt}>{post.when}</time>
							{#if post.floor}· {t.forFloor(post.floor)}{/if}
						</p>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{t.noPosts}</p>
		{/if}
	</section>

	<section class="part" aria-labelledby="polls-heading">
		<div class="section-head">
			<h2 id="polls-heading">{t.pollsHeading}</h2>
			<a href={resolve(`/(groep)/peilingen${data.query}`)}>{t.seeAll}</a>
		</div>
		{#if data.polls.length}
			<ul class="home-list">
				{#each data.polls as poll (poll.id)}
					<li>
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
						<a href={resolve('/(groep)/peilingen') + data.query + `#poll-${poll.id}`}
							>{poll.question}</a
						>
						<p class="meta">
							<time datetime={poll.createdAt}>{poll.when}</time>
							{#if poll.floor}· {t.forFloor(poll.floor)}{/if}
						</p>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="hint">{t.noPolls}</p>
		{/if}
	</section>

	{#if data.floors.length}
		<form method="POST" action="{data.actionQuery}/floor">
			<label for="floor">{t.yourFloor}</label>
			<select
				id="floor"
				name="floor"
				class="field"
				value={data.floors.find((f) => f.mine)?.id ?? ''}
			>
				<option value="">{t.noFloor}</option>
				{#each data.floors as floor (floor.id)}
					<option value={floor.id}>{floor.name}</option>
				{/each}
			</select>
			<button type="submit" class="btn">{t.save}</button>
		</form>
	{/if}

	<form method="POST" action="{data.actionQuery}/urgentMail">
		<label class="check" for="urgent-mail">
			<input
				id="urgent-mail"
				type="checkbox"
				name="urgentMail"
				checked={data.urgentMail}
				aria-describedby="urgent-mail-hint"
			/>
			{t.urgentMail}
		</label>
		<p id="urgent-mail-hint" class="hint">{t.urgentMailHint}</p>
		<button type="submit" class="btn">{t.save}</button>
	</form>

	{#if data.isAdmin}
		<section class="part" aria-labelledby="floors-heading">
			<h2 id="floors-heading">{t.manageFloors}</h2>
			{#if data.floors.length}
				<ul class="rows">
					{#each data.floors as floor (floor.id)}
						<li>
							<span>{floor.name}</span>
							<form method="POST" action="{data.actionQuery}/removeFloor">
								<input type="hidden" name="id" value={floor.id} />
								<button type="submit" class="btn btn-small" aria-label={t.removeFloor(floor.name)}
									>{t.remove}</button
								>
							</form>
						</li>
					{/each}
				</ul>
			{/if}
			<form method="POST" action="{data.actionQuery}/addFloor">
				<label for="new-floor">{t.addFloor}</label>
				<input
					id="new-floor"
					name="name"
					class="field"
					required
					maxlength={LIMITS.floor}
					autocomplete="off"
				/>
				<button type="submit" class="btn">{t.add}</button>
			</form>
			<a class="btn" data-sveltekit-reload href={resolve(`/(groep)/export${data.query}`)}>
				{et.downloadGroup}
			</a>
		</section>
	{/if}
</GroupScreen>

<style>
	.section-head {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: 12px;
	}

	.section-head a {
		font-size: var(--text-s);
	}

	.home-list {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.home-list li {
		display: flex;
		flex-direction: column;
		gap: 2px;
		padding: 10px 0;
		border-bottom: var(--hairline);
		overflow-wrap: anywhere;
	}

	.home-list a {
		color: var(--ink);
		font-weight: 600;
		text-decoration: none;
	}

	.home-list a:hover {
		text-decoration: underline;
	}
</style>
