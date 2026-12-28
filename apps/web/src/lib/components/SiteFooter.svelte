<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { resolve } from '$app/paths';
	import Wordmark from '#lib/components/Wordmark.svelte';
	import { footerText } from '#lib/i18n/footer.js';
	import type { Lang } from '#lib/i18n/login.js';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(footerText[lang]);
	const REPO = 'https://github.com/pieterrgrt/closeknit';
</script>

<footer>
	<Wordmark height={30} />
	<p>
		{t.about}
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a href={REPO}>{t.source}</a>
	</p>
	<nav aria-label={t.legal}>
		<a href={resolve(`/privacy?lang=${lang}`)}>{t.privacy}</a>
		<a href={resolve(`/voorwaarden?lang=${lang}`)}>{t.terms}</a>
		<a href={resolve(`/impressum?lang=${lang}`)}>Impressum</a>
		<a href={resolve(`/contact?lang=${lang}`)}>{t.contact}</a>
		<a href={resolve(`/melden?lang=${lang}`)}>{t.report}</a>
	</nav>
</footer>

<style>
	footer {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 24px;
		padding-top: 14px;
		border-top: var(--line);
	}

	p {
		font-size: var(--text-s);
		color: var(--muted);
	}

	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 0 16px;
		font-size: var(--text-s);
	}

	a {
		display: inline-flex;
		align-items: center;
		min-height: var(--tap);
		margin-left: 4px;
	}

	nav a {
		margin-left: 0;
	}

	@media print {
		footer {
			display: none;
		}
	}
</style>
