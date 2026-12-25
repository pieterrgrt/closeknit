<!--
SPDX-FileCopyrightText: 2026 Aldus Lab and Closeknit contributors
SPDX-License-Identifier: AGPL-3.0-or-later
-->
<!-- A search field that submits to the page itself, so it works without JavaScript. -->
<script lang="ts">
	let {
		id,
		label,
		submit,
		value,
		max = 100,
		hidden = {}
	}: {
		id: string;
		label: string;
		submit: string;
		value: string;
		max?: number;
		hidden?: Record<string, string>;
	} = $props();
</script>

<form method="GET" role="search">
	{#each Object.entries(hidden) as [name, hiddenValue] (name)}
		<input type="hidden" {name} value={hiddenValue} />
	{/each}
	<div class="input">
		<label for={id}>{label}</label>
		<input {id} name="q" type="search" class="field" maxlength={max} {value} autocomplete="off" />
	</div>
	<button type="submit" class="btn">{submit}</button>
</form>
