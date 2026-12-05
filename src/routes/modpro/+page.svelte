<script lang="ts">
	import type { PageProps } from './$types';
	import Search from '#lib/components/Search.svelte';
	import { resolve } from '$app/paths';

	let { data }: PageProps = $props();
</script>

<main class="mx-auto max-w-3xl space-y-6 p-4">
	<header>
		<Search />
	</header>

	<section class="space-y-4 border border-slate-700 bg-[#1e293b] p-4">
		{#if data.title}
			<h1 class="font-semibold">{data.title}</h1>
		{/if}

		{#if data.links.length > 0}
			<div class="flex flex-col gap-2">
				{#each data.links as link, index (index)}
					{#if link.url.includes('thenaukriadda') || link.url.includes('driveseed')}
						<a
							href={resolve(`/driveseed?url=${encodeURIComponent(link.url)}`)}
							class="border border-slate-600 bg-[#0f172a] px-4 py-2 text-sm"
						>
							{link.label}
						</a>
					{:else}
						<a
							href={link.url}
							target="_blank"
							rel="external noopener noreferrer"
							class="border border-slate-600 bg-[#0f172a] px-4 py-2 text-sm"
						>
							{link.label}
						</a>
					{/if}
				{/each}
			</div>
		{:else}
			<p class="text-slate-400">No links found.</p>
		{/if}
	</section>
</main>
