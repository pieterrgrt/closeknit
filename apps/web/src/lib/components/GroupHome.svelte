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
