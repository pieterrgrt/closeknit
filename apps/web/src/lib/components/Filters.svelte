<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- A row of choices that narrows a list down; the address holds the choice. -->
<script lang="ts">
	let {
		label,
		options
	}: { label: string; options: { label: string; href: string; current: boolean }[] } = $props();
</script>

<nav aria-label={label}>
	{#each options as option (option.href)}
		<!-- The page that uses this resolves the address. -->
		<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -->
		<a class="chip" href={option.href} aria-current={option.current ? 'true' : undefined}
			>{option.label}</a
		>
	{/each}
</nav>

<style>
	nav {
		display: flex;
		flex-wrap: wrap;
		gap: 8px;
	}
</style>
