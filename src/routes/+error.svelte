<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import type { ResolvedPathname } from '$app/types';
	import { resolve } from '$app/paths';
</script>

<main class="mx-auto max-w-2xl space-y-4 p-4">
	<div class="space-y-3 border border-slate-700 bg-[#1e293b] p-4">
		<h1 class="text-lg font-semibold">Error {page.status}</h1>
		<p class="text-sm text-slate-300">
			{page.error?.message ?? 'Something went wrong.'}
		</p>
		<div class="flex gap-2">
			<button
				type="button"
				onclick={() =>
					void goto(`${page.url.pathname}${page.url.search}` as ResolvedPathname, {
						replace: true,
						refreshAll: true
					})}
				class="cursor-pointer border border-slate-600 bg-[#0f172a] px-3 py-1 text-sm"
			>
				Reload
			</button>
			<a
				href={resolve('/')}
				onclick={(e) => {
					if (history.length > 1) {
						e.preventDefault();
						history.back();
					}
				}}
				class="border border-slate-600 bg-[#0f172a] px-3 py-1 text-sm"
			>
				Go Back
			</a>
		</div>
	</div>
</main>
