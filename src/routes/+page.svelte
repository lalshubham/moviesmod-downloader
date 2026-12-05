<script lang="ts">
	import type { PageProps } from './$types';
	import Search from '#lib/components/Search.svelte';
	import { resolve } from '$app/paths';
	import Pagination from '#lib/components/Pagination.svelte';

	let { data }: PageProps = $props();
</script>

<main class="mx-auto max-w-6xl space-y-6 p-4">
	<header>
		<Search query={data.query} />
	</header>

	{#if data.query}
		<h1 class="text-lg">Search Results for: {data.query}</h1>
	{/if}

	{#if data.posts.length > 0}
		<section class="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
			{#each data.posts as post (post.id)}
				<article class="border border-slate-700 bg-[#1e293b]">
					<a href={resolve('/[slug]', { slug: post.slug })} class="block space-y-2 p-2">
						{#if post.image}
							<img
								src={post.image}
								alt={post.title}
								loading="lazy"
								decoding="async"
								width="200"
								height="300"
								class="w-full"
							/>
						{/if}
						<h2 class="text-sm">{post.title}</h2>
					</a>
				</article>
			{/each}
		</section>
	{:else}
		<p class="text-slate-400">No results found.</p>
	{/if}

	<Pagination items={data.pagination} query={data.query} />
</main>
