<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- What signing in will look like (M1). Nothing is sent. -->
<script lang="ts">
	import { goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import Icon from '#lib/components/Icon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { demoData } from '#lib/demo/data.js';
	import { demoText, languages } from '#lib/i18n/demo.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
	const lang = $derived(data.lang);
	const t = $derived(demoText[lang]);
	const content = $derived(demoData[lang]);
	const query = $derived(`?lang=${lang}`);

	let email = $state('');
	let sent = $state(false);

	function sendLink(event: SubmitEvent) {
		event.preventDefault();
		sent = true;
	}

	function goDemo() {
		// eslint-disable-next-line svelte/no-navigation-without-resolve
		goto(resolve('/demo/(app)') + query);
	}
</script>

<svelte:head>
	<title>{t.login.titleDoc}</title>
</svelte:head>

<div class="screen">
	<header class="top">
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a class="brand" href={resolve('/demo/(app)') + query}>
			<Logo size={28} />
			<span>Closeknit</span>
		</a>
		<label class="lang">
			<span>{t.login.language}</span>
			<select value={lang}>
				{#each languages as language (language.code)}
					<option value={language.code}>{language.name}</option>
				{/each}
			</select>
		</label>
	</header>

	<main class="content">
		<div class="intro">
			<p class="eyebrow">{t.login.invite(content.group.name)}</p>
			<h1>{t.login.heading}</h1>
			<p class="lead">{t.login.lead}</p>
		</div>

		{#if sent}
			<section class="sent" aria-live="polite">
				<span class="mail"><Icon name="mail" size={30} /></span>
				<h2>{t.login.sentHeading}</h2>
				<p>
					{t.login.sentPrefix}
					<strong>{email || t.login.yourAddress}</strong>{t.login.sentSuffix}
				</p>
				<div class="row">
					<button type="button" class="btn btn-primary" onclick={goDemo}>
						{t.login.continue}
					</button>
					<button type="button" class="btn" onclick={() => (sent = false)}
						>{t.login.otherAddress}</button
					>
				</div>
			</section>
		{:else}
			<div class="form">
				<button type="button" class="btn btn-primary big" onclick={goDemo}>
					<Icon name="key" size={20} />
					{t.login.passkey}
				</button>
				<p class="divider"><span>{t.login.orEmail}</span></p>
				<form onsubmit={sendLink}>
					<label for="email">{t.login.email}</label>
					<input
						id="email"
						class="field"
						type="email"
						autocomplete="email"
						placeholder={t.login.emailPlaceholder}
						bind:value={email}
					/>
					<button type="submit" class="btn big">{t.login.send}</button>
				</form>
			</div>
		{/if}
	</main>

	<p class="foot">
		{t.login.foot1}<br />{t.login.foot2}
	</p>
</div>

<style>
	.screen {
		min-height: 100svh;
		max-width: 460px;
		margin: 0 auto;
		padding: 20px 22px 28px;
		display: flex;
		flex-direction: column;
		gap: 28px;
	}

	.top {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: 12px;
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 8px;
		color: var(--accent);
		text-decoration: none;
	}

	.brand span {
		color: var(--ink);
		font-size: var(--text-l);
		font-weight: var(--bold);
	}

	.lang {
		display: flex;
		align-items: center;
		gap: 6px;
		font-size: var(--text-s);
		color: var(--muted);
	}

	.lang select {
		min-height: var(--tap);
		padding: 0 10px;
		border: var(--line);
		background: var(--surface);
		color: var(--ink);
	}

	.content {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		gap: 28px;
	}

	.intro {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}

	.lead {
		font-size: var(--text-l);
		color: var(--body);
	}

	.form,
	form {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}

	form label {
		font-weight: 600;
	}

	.big {
		min-height: 52px;
		font-size: var(--text-l);
	}

	.divider {
		display: flex;
		align-items: center;
		gap: 12px;
		color: var(--muted);
		font-size: var(--text-s);
	}

	.divider::before,
	.divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background: var(--rule);
	}

	.sent {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 22px;
		background: var(--surface);
		border: var(--hairline);
	}

	.mail {
		color: var(--accent);
	}

	.sent p {
		color: var(--body);
	}

	.row {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	.foot {
		padding-top: 14px;
		border-top: var(--line);
		font-size: var(--text-s);
		color: var(--muted);
	}
</style>
