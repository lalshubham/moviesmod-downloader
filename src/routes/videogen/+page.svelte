<script lang="ts">
	import type { PageProps } from './$types';
	import { afterNavigate } from '$app/navigation';
	import Search from '#lib/components/Search.svelte';

	let { data }: PageProps = $props();

	afterNavigate(({ type }) => {
		if (type !== 'popstate') {
			location.href = data.downloadUrl;
		}
	});
</script>

<main class="mx-auto max-w-3xl space-y-6 p-4">
	<header>
		<Search />
	</header>

	<section class="space-y-4 border border-slate-700 bg-[#1e293b] p-4">
		<p class="text-sm text-slate-300">
			Your download should start automatically. If it doesn't, click the button below.
		</p>
		<a
			href={data.downloadUrl}
			rel="external noopener noreferrer"
			class="inline-block border border-slate-600 bg-[#0f172a] px-4 py-2 text-sm"
		>
			Download
		</a>
	</section>
</main>
