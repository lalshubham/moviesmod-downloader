<script lang="ts">
	import type { PageProps } from './$types';
	import { beforeNavigate, afterNavigate, goto } from '$app/navigation';
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	import Search from '#lib/components/Search.svelte';

	let { data }: PageProps = $props();
	let timer: ReturnType<typeof setTimeout> | undefined;

	beforeNavigate(() => clearTimeout(timer));

	afterNavigate(({ type }) => {
		clearTimeout(timer);

		if (data.downloadUrl && type !== 'popstate') {
			location.href = data.downloadUrl;
			return;
		}

		const pending = data.pending;
		if (!pending) return;

		const qs = page.url.searchParams.toString();
		timer = setTimeout(() => {
			void goto(
				pending.nextUrl
					? resolve(`/driveseed?url=${encodeURIComponent(pending.nextUrl)}`)
					: qs
						? resolve(`/driveseed?${qs}`)
						: resolve('/driveseed'),
				{ replace: true, refreshAll: true }
			);
		}, pending.delay * 1000);
	});
</script>

<main class="mx-auto max-w-3xl space-y-6 p-4">
	<header>
		<Search />
	</header>

	<section class="space-y-4 border border-slate-700 bg-[#1e293b] p-4">
		{#if data.pending}
			<div class="space-y-2">
				<p class="text-sm break-all">{data.pending.message}</p>
				<p class="text-xs text-slate-400">
					{data.pending.nextUrl
						? `Redirecting in ${data.pending.delay} seconds...`
						: `Checking again in ${data.pending.delay} seconds...`}
				</p>
			</div>
		{:else if data.downloadUrl}
			<div class="space-y-4">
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
			</div>
		{:else if data.links.length > 0}
			<div class="flex flex-col gap-2">
				{#each data.links as link, index (index)}
					{#if link.internal}
						<a
							href={resolve(`/driveseed?url=${encodeURIComponent(link.url)}`)}
							class="border border-slate-600 bg-[#0f172a] px-4 py-2 text-sm break-all"
						>
							{link.label}
						</a>
					{:else if /:\/\/(?:instant|cdn)\./i.test(link.url)}
						<a
							href={resolve(`/videogen?url=${encodeURIComponent(link.url)}`)}
							class="border border-slate-600 bg-[#0f172a] px-4 py-2 text-sm break-all"
						>
							{link.label}
						</a>
					{:else}
						<a
							href={link.url}
							target="_blank"
							rel="external noopener noreferrer"
							class="border border-slate-600 bg-[#0f172a] px-4 py-2 text-sm break-all"
						>
							{link.label}
						</a>
					{/if}
				{/each}
			</div>
		{:else}
			<p class="text-slate-400">No download links found.</p>
		{/if}
	</section>
</main>
