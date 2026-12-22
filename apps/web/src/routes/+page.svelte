<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<script lang="ts">
	import GroupHome from '#lib/components/GroupHome.svelte';
	import HomePage from '#lib/components/HomePage.svelte';
	import type { PageProps } from './$types';

	let { data, form }: PageProps = $props();
</script>

{#if data.home}
	<HomePage {data} />
{:else}
	<GroupHome {data} {form} />
{/if}
