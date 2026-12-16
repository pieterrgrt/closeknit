<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { onMount } from 'svelte';
	import GroupScreen from '#lib/components/GroupScreen.svelte';
	import { formatDay, groupText } from '#lib/i18n/groups.js';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
	const t = $derived(groupText[data.lang]);
	const invite = $derived(form && 'invite' in form ? form.invite : null);

	// Copying, sharing and printing need JavaScript; the link itself does not.
	let scripted = $state(false);
	let canShare = $state(false);
	let copied = $state<boolean | null>(null);
	onMount(() => {
		scripted = true;
		canShare = typeof navigator.share === 'function';
	});

	async function copy(link: string) {
		try {
			await navigator.clipboard.writeText(link);
			copied = true;
		} catch {
			copied = false;
		}
	}

	async function share(link: string) {
		try {
			await navigator.share({ title: data.groupName, url: link });
		} catch {
			// Closing the share sheet also ends up here; there is nothing to report.
		}
	}
</script>

<GroupScreen {data} title={t.invite}>
	<div class="screen-only"><h1>{t.invite}</h1></div>
	{#if form && 'error' in form && form.error}
		<p class="error" role="alert">{t.errors[form.error]}</p>
	{/if}

	{#if invite}
		<section class="panel poster" aria-labelledby="invite-heading">
			<h2 id="invite-heading" class="screen-only">{t.inviteReady}</h2>
			<p class="print-only poster-name">{data.groupName}</p>
			<p class="print-only">{t.posterLead}</p>
			<!-- Always dark on white, also in the dark theme: scanners need it. -->
			<svg
				class="qr"
				viewBox="-4 -4 {invite.qr.size + 8} {invite.qr.size + 8}"
				role="img"
				aria-label={t.qrLabel}
				shape-rendering="crispEdges"
			>
				<rect x="-4" y="-4" width={invite.qr.size + 8} height={invite.qr.size + 8} fill="#ffffff" />
				<path d={invite.qr.path} fill="#000000" />
			</svg>
			<p class="print-only link-text">{invite.link}</p>
			<p class="meta">{t.validUntil(formatDay(invite.expiresAt, data.lang))}</p>
			<div class="input screen-only">
				<label for="link">{t.inviteLink}</label>
				<input id="link" class="field" readonly value={invite.link} />
			</div>
			<p class="screen-only">{t.inviteOnce}</p>
			{#if scripted}
				<div class="buttons screen-only">
					<button type="button" class="btn btn-primary" onclick={() => copy(invite.link)}
						>{t.copy}</button
					>
					{#if canShare}
						<button type="button" class="btn" onclick={() => share(invite.link)}>{t.share}</button>
					{/if}
					<button type="button" class="btn" onclick={() => window.print()}>{t.print}</button>
				</div>
				<p class="meta screen-only" role="status">
					{copied === null ? '' : copied ? t.copied : t.copyFailed}
				</p>
			{/if}
		</section>
	{/if}

	<form method="POST" action="{data.actionQuery}/create" class="screen-only">
		<p class="lead">{data.requireApproval ? t.inviteLeadApproval : t.inviteLead}</p>
		<div class="input">
			<label for="days">{t.validFor}</label>
			<select id="days" name="days" class="field" value="30">
				{#each data.days as n (n)}<option value={String(n)}>{t.days(n)}</option>{/each}
			</select>
		</div>
		<div class="input">
			<label for="maxUses">{t.maxUses} <span class="hint">({t.optional})</span></label>
			<input id="maxUses" name="maxUses" class="field" type="number" min="1" max="1000" />
		</div>
		<button type="submit" class="btn btn-primary big">{t.makeInvite}</button>
	</form>

	<section class="part screen-only" aria-labelledby="active-heading">
		<h2 id="active-heading">{t.activeInvites}</h2>
		{#if data.invites.length}
			<ul class="rows">
				{#each data.invites as item (item.id)}
					{@const made = formatDay(item.createdAt, data.lang)}
					<li>
						<div class="about">
							<strong>{t.madeOn(made)}</strong>
							<span class="meta">{t.validUntil(formatDay(item.expiresAt, data.lang))}</span>
							<span class="meta">{t.used(item.uses, item.maxUses)}</span>
						</div>
						<form method="POST" action="{data.actionQuery}/revoke">
							<input type="hidden" name="id" value={item.id} />
							<button type="submit" class="btn btn-small" aria-label={t.revokeLabel(made)}
								>{t.revoke}</button
							>
						</form>
					</li>
				{/each}
			</ul>
		{:else}
			<p class="meta">{t.noInvites}</p>
		{/if}
	</section>
</GroupScreen>

<style>
	.qr {
		width: 100%;
		max-width: 280px;
		align-self: center;
		border-radius: 8px;
	}

	.buttons {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}

	.about {
		display: flex;
		flex-direction: column;
	}

	.print-only {
		display: none;
	}

	@media print {
		/* Over the layout of forms and fields in the frame around this page. */
		.screen-only {
			display: none !important;
		}

		.print-only {
			display: block;
		}

		.poster {
			border: 0;
			text-align: center;
		}

		.poster-name {
			font-size: 2rem;
			font-weight: 650;
		}

		.qr {
			max-width: 11cm;
		}

		.link-text {
			font-size: 0.875rem;
			overflow-wrap: anywhere;
		}
	}
</style>
