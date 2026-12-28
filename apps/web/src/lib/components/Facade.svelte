<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Pantoffel contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- The front of a house with nine windows and a letter of pantoffel in each.
     Pressing a window lowers a blind with a thing on it; the text on the doorstep
     says what it is. Without JavaScript all nine texts are listed. -->
<script lang="ts">
	import { letters } from '#lib/brand/letters.js';
	import { objects } from '#lib/brand/objects.js';
	import { homeText } from '#lib/i18n/home.js';
	import type { Lang } from '#lib/i18n/login.js';

	let { lang }: { lang: Lang } = $props();
	const t = $derived(homeText[lang]);

	let open = $state<number | null>(null);
	const shown = $derived(open === null ? { title: t.house, note: t.houseNote } : t.behind[open]!);
</script>

<div class="scene">
	<h1 class="visually-hidden">Pantoffel</h1>
	<div class="house" role="group" aria-label={t.windows}>
		{#each letters as letter, i (i)}
			<button
				type="button"
				aria-pressed={open === i}
				aria-label="{letter.char}: {t.behind[i]!.title}"
				onclick={() => (open = open === i ? null : i)}
			>
				<svg viewBox="0 0 100 128" aria-hidden="true">
					<path
						class:hairline={letter.char === 'o'}
						d={letter.d}
						transform="translate({(100 - letter.width) / 2} {letter.char === 'p' ? 78 : 97})"
					/>
				</svg>
				<span class="blind {objects[i]!.colour}">
					<svg viewBox="0 0 100 100" aria-hidden="true">
						<path d={objects[i]!.d} fill-rule="evenodd" />
					</svg>
				</span>
			</button>
		{/each}
	</div>
	<div class="step">
		<p class="tag">{t.example}</p>
		<div aria-live="polite">
			<p class="title">{shown.title}</p>
			<p class="note">
				{shown.note}
				{#if open === null}<span class="tap">{t.tap}</span>{/if}
			</p>
		</div>
		<noscript>
			<ul>
				{#each t.behind as item (item.title)}
					<li>{item.title}<br />{item.note}</li>
				{/each}
			</ul>
		</noscript>
	</div>
</div>

<style>
	.house {
		position: relative;
		width: calc(100% - 40px);
		max-width: 420px;
		margin: 12px auto 0;
		padding: 18px 18px 22px;
		border: var(--line);
		border-bottom: 0;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 14px;
	}

	/* The cornice. */
	.house::before {
		content: '';
		position: absolute;
		inset: -12px -12px auto;
		height: 12px;
		border: var(--line);
		background: var(--paper);
	}

	button {
		position: relative;
		aspect-ratio: 100 / 124;
		padding: 0;
		border: var(--line);
		border-radius: 0;
		background: var(--surface);
		color: var(--ink);
		overflow: hidden;
		cursor: pointer;
		-webkit-tap-highlight-color: transparent;
	}

	@media (hover: hover) {
		button:hover {
			outline: 2px solid var(--ink);
		}
	}

	button:focus-visible {
		outline: 3px solid var(--accent);
		outline-offset: 2px;
	}

	button > svg {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		fill: currentColor;
	}

	.hairline {
		stroke: currentColor;
		stroke-width: 2;
	}

	.blind {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: #ffffff;
		clip-path: inset(0 0 100%);
		transition: clip-path 320ms cubic-bezier(0.22, 1, 0.36, 1);
	}

	.blind svg {
		width: 72%;
		fill: currentColor;
	}

	[aria-pressed='true'] .blind {
		clip-path: inset(0);
	}

	.rood {
		background: var(--rood);
	}
	.blauw {
		background: var(--blauw);
	}
	.oker {
		background: var(--oker);
	}
	.groen {
		background: var(--groen);
	}
	.pruim {
		background: var(--pruim);
	}

	.step {
		min-height: 118px;
		padding: 12px 20px 14px;
		border-top: var(--line);
	}

	.title {
		font-size: var(--text-xl);
		font-weight: var(--bold);
		line-height: 1.2;
		margin-top: 6px;
	}

	.note {
		color: var(--body);
	}

	ul {
		margin: 12px 0 0;
		padding-left: 20px;
	}

	@media (min-width: 800px) {
		.scene {
			display: grid;
			grid-template-columns: minmax(0, 400px) minmax(0, 1fr);
			gap: 0 56px;
			align-items: end;
			max-width: 1040px;
			margin: 0 auto;
			padding: 0 32px;
		}

		.house {
			width: calc(100% - 24px);
		}

		.step {
			min-height: 0;
			padding: 0 0 32px;
			border: 0;
		}

		.step > div {
			min-height: 6.5rem;
		}

		.title {
			font-size: 2.25rem;
			line-height: 1.1;
			letter-spacing: -0.02em;
			margin: 12px 0 8px;
			text-wrap: balance;
		}

		.note {
			font-size: var(--text-l);
		}
	}

	/* Nothing to press without JavaScript; the texts are listed instead. */
	@media (scripting: none) {
		.tap {
			display: none;
		}

		button {
			pointer-events: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.blind {
			transition: none;
		}
	}
</style>
