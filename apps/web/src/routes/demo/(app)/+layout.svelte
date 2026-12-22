<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import DemoBar from '#lib/components/DemoBar.svelte';
	import Icon from '#lib/components/Icon.svelte';
	import Logo from '#lib/components/Logo.svelte';
	import { group } from '#lib/demo/data.js';
	import { demo } from '#lib/demo/store.svelte.js';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	const nav = [
		{ route: '/demo/(app)', label: 'Overzicht', icon: 'home' },
		{ route: '/demo/(app)/prikbord', label: 'Prikbord', icon: 'board' },
		{ route: '/demo/(app)/chat', label: 'Chat', icon: 'chat' },
		{ route: '/demo/(app)/agenda', label: 'Agenda', icon: 'calendar' },
		{ route: '/demo/(app)/uitleen', label: 'Uitleenhoek', icon: 'box' }
	] as const;

	// By route: while rendering on the server, resolve() gives relative addresses.
	function current(route: string): 'page' | undefined {
		const id = page.route.id ?? '';
		const here = id === route || (route !== nav[0].route && id.startsWith(`${route}/`));
		return here ? 'page' : undefined;
	}
</script>

<DemoBar />

<a class="skip" href="#inhoud">Naar de inhoud</a>

<div class="shell">
	<aside class="side">
		<a class="brand" href={resolve('/demo/(app)')}>
			<Logo size={30} />
			<span>{group.name}</span>
		</a>
		<nav aria-label="Menu">
			<ul>
				{#each nav as item (item.route)}
					<li>
						<a href={resolve(item.route)} aria-current={current(item.route)} class="side-link">
							<Icon name={item.icon} size={20} />
							{item.label}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
		<div class="channels">
			<p class="eyebrow">Chat</p>
			<ul>
				{#each demo.channels as channel (channel.id)}
					<li>
						<a
							class="side-link small"
							href={resolve('/demo/(app)/chat/[kanaal]', { kanaal: channel.id })}
							aria-current={page.params.kanaal === channel.id ? 'page' : undefined}
						>
							# {channel.name}
						</a>
					</li>
				{/each}
			</ul>
		</div>
		<p class="foot">Closeknit · open source · gehost in Europa</p>
	</aside>

	<main id="inhoud">
		{@render children()}
	</main>
</div>

<nav class="tabs" aria-label="Hoofdmenu">
	{#each nav as item (item.route)}
		<a href={resolve(item.route)} aria-current={current(item.route)}>
			<Icon name={item.icon} />
			<span>{item.label === 'Uitleenhoek' ? 'Uitlenen' : item.label}</span>
		</a>
	{/each}
</nav>

<style>
	.skip {
		position: absolute;
		left: -9999px;
	}

	.skip:focus {
		left: 16px;
		top: 56px;
		z-index: 10;
		padding: 8px 14px;
		background: var(--surface);
	}

	.shell {
		display: flex;
		min-height: calc(100svh - 48px);
	}

	.side {
		display: none;
	}

	main {
		flex: 1;
		min-width: 0;
		padding: 0 0 96px;
	}

	.tabs {
		position: fixed;
		inset: auto 0 0 0;
		display: grid;
		grid-template-columns: repeat(5, minmax(0, 1fr));
		padding-bottom: env(safe-area-inset-bottom);
		background: var(--surface);
		border-top: var(--line);
		z-index: 5;
	}

	.tabs a {
		min-height: 60px;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 3px;
		font-size: 0.75rem;
		color: var(--body);
		text-decoration: none;
	}

	.tabs a + a {
		border-left: var(--line);
	}

	.tabs a[aria-current='page'] {
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 600;
	}

	.tabs a:focus-visible {
		outline-offset: -5px;
	}

	@media (min-width: 900px) {
		.side {
			display: flex;
			flex-direction: column;
			gap: 28px;
			width: 260px;
			flex-shrink: 0;
			padding: 28px 18px;
			background: var(--surface);
			border-right: var(--line);
		}

		.tabs {
			display: none;
		}

		main {
			padding: 0 0 64px;
		}
	}

	.brand {
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--accent);
		text-decoration: none;
	}

	.brand span {
		color: var(--ink);
		font-size: var(--text-l);
		font-weight: var(--bold);
	}

	.side ul {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.side-link {
		min-height: var(--tap);
		padding: 0 12px;
		display: flex;
		align-items: center;
		gap: 10px;
		color: var(--body);
		text-decoration: none;
	}

	.side-link.small {
		min-height: var(--tap);
		font-size: 0.9375rem;
	}

	.side-link:hover {
		text-decoration: underline;
	}

	.side-link[aria-current='page'] {
		background: var(--accent);
		color: var(--on-accent);
		font-weight: 600;
	}

	.channels .eyebrow {
		padding: 0 12px 6px;
	}

	.foot {
		margin-top: auto;
		padding: 0 12px;
		font-size: var(--text-s);
		color: var(--muted);
	}
</style>
