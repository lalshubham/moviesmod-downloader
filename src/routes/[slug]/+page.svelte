<script lang="ts">
	import type { PageProps } from './$types';
	import Search from '#lib/components/Search.svelte';
	import { resolve } from '$app/paths';

	let { data }: PageProps = $props();
</script>

<main class="mx-auto max-w-4xl space-y-6 p-4">
	<header>
		<Search />
	</header>

	<article class="space-y-6 border border-slate-700 bg-[#1e293b] p-4">
		{#if data.post.info.length > 0}
			<section class="space-y-2">
				<h2 class="font-semibold">Info</h2>
				<ul class="list-disc space-y-1 pl-5 text-sm">
					{#each data.post.info as item, index (index)}
						<li>{item}</li>
					{/each}
				</ul>
			</section>
		{/if}

		{#if data.post.screenshots.length > 0}
			<section class="space-y-2">
				<h2 class="font-semibold">Screenshots</h2>
				<div class="grid gap-2 sm:grid-cols-2">
					{#each data.post.screenshots as src, index (index)}
						<img
							{src}
							alt={`Screenshot ${index + 1}`}
							loading="lazy"
							decoding="async"
							class="w-full"
						/>
					{/each}
				</div>
			</section>
		{/if}

		{#if data.post.downloads.length > 0}
			<section class="space-y-4">
				<h2 class="font-semibold">Download Links</h2>
				{#each data.post.downloads as group, index (index)}
					<div class="space-y-2 border-t border-slate-700 pt-3">
						<h3 class="text-sm font-medium">{group.title}</h3>
						<div class="flex flex-wrap gap-2">
							{#each group.links as link, linkIndex (linkIndex)}
								{#if link.url}
									<a
										href={resolve(`/modpro?url=${encodeURIComponent(link.url)}`)}
										class="border border-slate-600 bg-[#0f172a] px-3 py-1 text-sm"
									>
										{link.label}
									</a>
								{:else}
									<span
										class="border border-slate-700 bg-[#0f172a] px-3 py-1 text-sm text-slate-400 line-through"
									>
										{link.label}
									</span>
								{/if}
							{/each}
						</div>
					</div>
				{/each}
			</section>
		{/if}
	</article>
</main>
