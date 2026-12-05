<script lang="ts">
	import type { PaginationItem } from '#lib/server/posts.ts';
	import { resolve } from '$app/paths';

	interface Props {
		items: PaginationItem[];
		query?: string;
	}

	let { items, query = '' }: Props = $props();

	function buildQuery(page: number): string {
		const parts: string[] = [];
		if (query) parts.push(`s=${encodeURIComponent(query)}`);
		if (page > 1) parts.push(`page=${page}`);
		return parts.join('&');
	}
</script>

{#if items.length > 0}
	<nav aria-label="Posts pagination" class="flex flex-wrap gap-2">
		{#each items as item, index (index)}
			{#if item.current}
				<span
					aria-current="page"
					class="border border-slate-500 bg-slate-100 px-3 py-1 text-slate-900"
				>
					{item.label}
				</span>
			{:else if item.page !== null}
				{@const qs = buildQuery(item.page)}
				<a
					href={qs ? resolve(`/?${qs}`) : resolve('/')}
					class="border border-slate-700 bg-[#1e293b] px-3 py-1"
				>
					{item.label}
				</a>
			{:else}
				<span class="px-2 py-1 text-slate-400">{item.label}</span>
			{/if}
		{/each}
	</nav>
{/if}
