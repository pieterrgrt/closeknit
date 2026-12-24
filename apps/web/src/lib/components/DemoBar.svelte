<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Tells visitors this is a demo and lets them try the group accent and theme. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import LangSwitch from '#lib/components/LangSwitch.svelte';
	import { accentIds } from '#lib/demo/data.js';
	import { prefs, type Theme } from '#lib/demo/store.svelte.js';
	import { demoText } from '#lib/i18n/demo.js';
	import type { Lang } from '#lib/i18n/login.js';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(demoText[lang]);
	const query = $derived(`?lang=${lang}`);
	const themes = $derived([
		{ id: 'system' as Theme, label: t.demoBar.themes.system },
		{ id: 'light' as Theme, label: t.demoBar.themes.light },
		{ id: 'dark' as Theme, label: t.demoBar.themes.dark }
	]);
</script>

<div class="bar">
	<p class="note"><strong>{t.demoBar.label}</strong> · {t.demoBar.notStored}</p>
	<!-- eslint-disable svelte/no-navigation-without-resolve -->
	<nav aria-label={t.demoBar.nav}>
		<a href={resolve('/') + query}>{t.demoBar.about}</a>
		<a href={resolve('/demo/inloggen') + query}>{t.demoBar.signInScreen}</a>
	</nav>
	<!-- eslint-enable svelte/no-navigation-without-resolve -->
	<div class="lang">
		<LangSwitch {lang} />
	</div>
	<div class="controls">
		<fieldset class="swatches">
			<legend class="visually-hidden">{t.demoBar.accentLabel}</legend>
			{#each accentIds as accent (accent)}
				<label class="swatch" data-swatch={accent} title={t.accents[accent]}>
					<input
						type="radio"
						name="accent"
						value={accent}
						bind:group={prefs.accent}
						class="visually-hidden"
					/>
					<span class="visually-hidden">{t.accents[accent]}</span>
				</label>
			{/each}
		</fieldset>
		<label class="theme">
			<span class="visually-hidden">{t.demoBar.theme}</span>
			<select bind:value={prefs.theme}>
				{#each themes as theme (theme.id)}
					<option value={theme.id}>{theme.label}</option>
				{/each}
			</select>
		</label>
	</div>
</div>

<style>
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 4px 16px;
		padding: 8px 16px 4px;
		background: var(--ink);
		color: var(--paper);
		font-size: var(--text-s);
	}

	.note {
		flex: 1 0 100%;
	}

	.controls {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
	}

	.lang {
		margin-right: -8px;
		/* The switch sits on the ink bar; give its links the bar's colours. */
		--muted: var(--paper);
		--ink: var(--paper);
	}

	.swatches {
		display: flex;
		gap: 0;
		margin: 0 0 0 -8px;
		padding: 0;
		border: 0;
	}

	/* The coloured square is 28px, the area to tap 44px. */
	.swatch {
		width: var(--tap);
		height: var(--tap);
		border: 8px solid var(--ink);
		cursor: pointer;
		position: relative;
	}

	.swatch:has(input:checked) {
		border-width: 6px;
		outline: 2px solid var(--paper);
		outline-offset: -6px;
	}

	.swatch:has(input:focus-visible) {
		outline: 3px solid var(--paper);
		outline-offset: -3px;
	}

	.swatch[data-swatch='groen'] {
		background: var(--groen);
	}
	.swatch[data-swatch='blauw'] {
		background: var(--blauw);
	}
	.swatch[data-swatch='baksteen'] {
		background: var(--rood);
	}
	.swatch[data-swatch='pruim'] {
		background: var(--pruim);
	}
	.swatch[data-swatch='oker'] {
		background: var(--oker);
	}

	select {
		min-height: var(--tap);
		padding: 0 8px;
		border: 2px solid var(--paper);
		background: transparent;
		color: var(--paper);
	}

	select option {
		background: var(--surface);
		color: var(--ink);
	}

	nav {
		display: flex;
		gap: 16px;
	}

	nav a {
		min-height: var(--tap);
		display: inline-flex;
		align-items: center;
		color: var(--paper);
	}

	@media (min-width: 720px) {
		.bar {
			padding-top: 4px;
		}

		.note {
			flex: 1;
		}

		.controls {
			width: auto;
			order: 2;
		}

		.lang {
			order: 3;
			margin-right: 0;
		}

		nav {
			order: 4;
		}
	}
</style>
