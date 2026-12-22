<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- Tells visitors this is a demo and lets them try the group accent and theme. -->
<script lang="ts">
	import { resolve } from '$app/paths';
	import { accents } from '#lib/demo/data.js';
	import { prefs, type Theme } from '#lib/demo/store.svelte.js';

	const themes: { id: Theme; label: string }[] = [
		{ id: 'system', label: 'Automatisch' },
		{ id: 'light', label: 'Licht' },
		{ id: 'dark', label: 'Donker' }
	];
</script>

<div class="bar">
	<p class="note"><strong>Voorbeeld</strong> · niets wordt opgeslagen</p>
	<nav aria-label="Voorbeeld">
		<a href={resolve('/?lang=nl')}>Over Closeknit</a>
		<a href={resolve('/demo/inloggen')}>Inlogscherm</a>
	</nav>
	<div class="controls">
		<fieldset class="swatches">
			<legend class="visually-hidden">Accentkleur van de groep</legend>
			{#each accents as accent (accent.id)}
				<label class="swatch" data-swatch={accent.id} title={accent.label}>
					<input
						type="radio"
						name="accent"
						value={accent.id}
						bind:group={prefs.accent}
						class="visually-hidden"
					/>
					<span class="visually-hidden">{accent.label}</span>
				</label>
			{/each}
		</fieldset>
		<label class="theme">
			<span class="visually-hidden">Thema</span>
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
		gap: 8px 16px;
		padding: 4px 16px;
		background: var(--ink);
		color: var(--paper);
		font-size: var(--text-s);
	}

	.note {
		flex: 1;
	}

	.controls {
		width: 100%;
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 12px;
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
		.controls {
			width: auto;
			order: 2;
		}

		nav {
			order: 3;
		}
	}
</style>
