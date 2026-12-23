<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import AuthScreen from '#lib/components/AuthScreen.svelte';
	import { groupText } from '#lib/i18n/groups.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(groupText[data.lang]);

	const place = (m: { floors: string[]; unit: string | null }) =>
		[...m.floors, m.unit ? t.unitShort(m.unit) : ''].filter(Boolean).join(', ');
</script>

{#if form && ('left' in form || 'deletedGroup' in form)}
	{@const deleted = 'deletedGroup' in form}
	<AuthScreen lang={data.lang} title={deleted ? t.deleteGroup : t.leave}>
		<h1>{deleted ? t.deletedGroup(data.groupName) : t.left(data.groupName)}</h1>
		<!-- The list of groups is on the site, outside this subdomain. -->
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a class="btn big" href={data.groupsUrl}>{t.allGroups}</a>
	</AuthScreen>
{:else}
	<GroupScreen {data} title={t.members}>
		<h1>{t.members}</h1>
		{#if form && 'error' in form && form.error}
			<p class="error" role="alert">{t.errors[form.error]}</p>
		{/if}

		{#if data.pending.length}
			<section class="part" aria-labelledby="pending-heading">
				<h2 id="pending-heading">{t.pending}</h2>
				<ul class="rows">
					{#each data.pending as member (member.id)}
						{@const name = member.name ?? t.noName}
						<li>
							<div class="who">
								<strong>{name}</strong>
								<span class="meta">{place(member)}</span>
							</div>
							<div class="actions">
								<form method="POST" action="{data.actionQuery}/approve">
									<input type="hidden" name="id" value={member.id} />
									<button
										type="submit"
										class="btn btn-primary btn-small"
										aria-label={t.approveLabel(name)}>{t.approve}</button
									>
								</form>
								<form method="POST" action="{data.actionQuery}/remove">
									<input type="hidden" name="id" value={member.id} />
									<button type="submit" class="btn btn-small" aria-label={t.declineLabel(name)}
										>{t.decline}</button
									>
								</form>
							</div>
						</li>
					{/each}
				</ul>
			</section>
		{/if}

		<ul class="rows" aria-label={t.members}>
			{#each data.members as member (member.id)}
				{@const name = member.name ?? t.noName}
				<li>
					<div class="who">
						<strong>{name}{member.me ? ` (${t.you})` : ''}</strong>
						<span class="meta">{place(member)}</span>
					</div>
					{#if member.role !== 'member'}<span class="tag">{t.roles[member.role]}</span>{/if}
					{#if data.isOwner && !member.me}
						<details>
							<summary aria-label={t.makeOwnerLabel(name)}>{t.makeOwner}</summary>
							<form method="POST" action="{data.actionQuery}/makeOwner">
								<p>{t.makeOwnerWarning(name)}</p>
								<input type="hidden" name="id" value={member.id} />
								<button type="submit" class="btn btn-small">{t.makeOwnerLabel(name)}</button>
							</form>
						</details>
					{/if}
					{#if member.removable}
						<details>
							<summary aria-label={t.removeMemberLabel(name)}>{t.remove}</summary>
							<form method="POST" action="{data.actionQuery}/remove">
								<p>{t.removeWarning}</p>
								<input type="hidden" name="id" value={member.id} />
								<button type="submit" class="btn btn-small">{t.removeMemberLabel(name)}</button>
							</form>
						</details>
					{/if}
				</li>
			{/each}
		</ul>

		{#if data.isOwner}
			<section class="part" id="delete-group" aria-labelledby="delete-group-heading">
				<h2 id="delete-group-heading">{t.deleteGroup}</h2>
				<p>{t.deleteGroupWarning}</p>
				<form method="POST" action="{data.actionQuery}/deleteGroup">
					<label for="delete-group-name">{t.deleteGroupName(data.groupName)}</label>
					<input
						id="delete-group-name"
						name="name"
						class="field"
						type="text"
						autocomplete="off"
						required
						aria-invalid={form && 'deleteError' in form ? 'true' : undefined}
						aria-describedby={form && 'deleteError' in form ? 'delete-group-error' : undefined}
					/>
					{#if form && 'deleteError' in form && form.deleteError}
						<p id="delete-group-error" class="error" role="alert">{t.errors[form.deleteError]}</p>
					{/if}
					<button type="submit" class="btn">{t.deleteGroup}</button>
				</form>
			</section>
		{:else}
			<details>
				<summary>{t.leave}</summary>
				<form method="POST" action="{data.actionQuery}/leave">
					<p>{t.leaveWarning}</p>
					<button type="submit" class="btn">{t.leave}</button>
				</form>
			</details>
		{/if}
	</GroupScreen>
{/if}

<style>
	.who {
		display: flex;
		flex-direction: column;
		min-width: 0;
	}

	.actions {
		display: flex;
		gap: 8px;
	}

	details[open] {
		flex-basis: 100%;
	}
</style>
