<script lang="ts">
	import { resolve } from '$app/paths';

	interface Props {
		query?: string;
	}

	let { query = '' }: Props = $props();
</script>

<form method="GET" action={resolve('/')} class="flex gap-2">
	<input
		type="search"
		name="s"
		value={query}
		placeholder="What are you looking for?"
		class="w-full border border-slate-700 bg-[#1e293b] p-2 placeholder:text-slate-400"
	/>
	<button type="submit" class="cursor-pointer border border-slate-700 bg-[#1e293b] px-4 py-2">
		Search
	</button>
</form>
