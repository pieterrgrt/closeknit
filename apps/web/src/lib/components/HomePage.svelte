<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The home page of the site: what Closeknit is, the example and the source code. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Facade from '#lib/components/Facade.svelte';
	import LangSwitch from '#lib/components/LangSwitch.svelte';
	import SiteFooter from '#lib/components/SiteFooter.svelte';
	import { homeText } from '#lib/i18n/home.js';
	import type { Lang, LangQuery } from '#lib/i18n/login.js';

	let { data }: { data: { lang: Lang; query: LangQuery; signedIn: boolean } } = $props();
	const t = $derived(homeText[data.lang]);
</script>

<svelte:head>
	<title>Closeknit</title>
	<meta name="description" content={t.description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content="Closeknit" />
	<meta property="og:description" content={t.description} />
	<meta property="og:image" content="{page.url.origin}/og.png" />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta name="twitter:card" content="summary_large_image" />
</svelte:head>

<header>
	<LangSwitch lang={data.lang} />
	{#if data.signedIn}
		<a href={resolve(`/groepen${data.query}`)}>{t.yourGroups}</a>
	{:else}
		<a href={resolve(`/inloggen${data.query}`)}>{t.signIn}</a>
	{/if}
</header>

<main>
	<Facade lang={data.lang} />

	<div class="ground">
		<div class="text">
			<p class="lead">{t.lead}</p>

			<section aria-labelledby="works">
				<h2 id="works">{t.worksHeading}</h2>
				<dl>
					{#each t.works as [name, what] (name)}
						<div>
							<dt>{name}</dt>
							<dd>{what}</dd>
						</div>
					{/each}
				</dl>
			</section>

			<section aria-labelledby="later">
				<h2 id="later">{t.laterHeading}</h2>
				<p>{t.later}</p>
			</section>

			<section aria-labelledby="demo">
				<h2 id="demo">{t.demoHeading}</h2>
				<div class="with-link">
					<p>{t.demo}</p>
					<a class="btn btn-primary" href={resolve('/demo/(app)')}>{t.openDemo}</a>
				</div>
			</section>

			<section aria-labelledby="source">
				<h2 id="source">{t.sourceHeading}</h2>
				<div class="with-link">
					<p>{t.source}</p>
					<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
					<a class="btn" href="https://github.com/pieterrgrt/closeknit">{t.openSource}</a>
				</div>
			</section>
			<SiteFooter lang={data.lang} />
		</div>
	</div>
</main>

<style>
	header {
		display: flex;
		justify-content: space-between;
		align-items: center;
		max-width: 1040px;
		margin: 0 auto;
		padding: 4px 20px 0 8px;
	}

	header > a {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		color: var(--ink);
		font-weight: 600;
	}

	.ground {
		border-top: var(--line);
		background: var(--surface);
	}

	.text {
		max-width: 1040px;
		margin: 0 auto;
		padding: 20px 20px 28px;
	}

	.lead {
		max-width: 38rem;
		padding-bottom: 32px;
		font-size: var(--text-l);
	}

	section {
		padding: 18px 0 32px;
		border-top: var(--line);
		color: var(--body);
	}

	h2 {
		margin-bottom: 10px;
		color: var(--ink);
	}

	dl {
		margin: 0;
		display: grid;
		gap: 14px;
	}

	dt {
		color: var(--ink);
		font-weight: var(--bold);
	}

	dd {
		margin: 0;
	}

	section p,
	dd {
		max-width: 38rem;
	}

	.with-link {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 14px;
	}

	@media (min-width: 800px) {
		header {
			padding: 12px 32px 0 20px;
		}

		.text {
			padding: 36px 32px 32px;
		}

		.lead {
			font-size: var(--text-xl);
			line-height: 1.4;
			max-width: 44rem;
			padding-bottom: 44px;
		}

		section {
			display: grid;
			grid-template-columns: 400px minmax(0, 1fr);
			gap: 0 56px;
			padding: 20px 0 40px;
		}

		dl > div {
			display: grid;
			grid-template-columns: 8.5rem minmax(0, 1fr);
		}
	}
</style>
