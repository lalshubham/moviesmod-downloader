<script lang="ts">
	import './layout.css';
	import type { LayoutProps } from './$types';
	import { navigating } from '$app/state';
	import { resolve } from '$app/paths';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href="/logo.png" />
	<title>MoviesMod Downloader</title>
</svelte:head>

{#if navigating.to}
	<span class="navigating"></span>
{/if}

{@render children()}

<footer class="mx-auto max-w-6xl px-4 py-6 text-center text-xs text-slate-400">
	<a href={resolve('/disclaimer')} class="hover:text-slate-200 hover:underline">
		Disclaimer &amp; DMCA
	</a>
</footer>
