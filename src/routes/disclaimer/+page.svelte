<script lang="ts">
	import Search from '#lib/components/Search.svelte';
</script>

<main class="mx-auto max-w-3xl space-y-6 p-4">
	<header>
		<Search />
	</header>

	<article class="space-y-6 border border-slate-700 bg-[#1e293b] p-4 text-sm text-slate-300">
		<section class="space-y-2">
			<h1 class="text-base font-semibold text-slate-100">Disclaimer</h1>
			<p>
				This site is an independent, non-profit open-source project and is not affiliated with
				MoviesMod or any third-party file hosting service.
			</p>
			<ul class="list-disc space-y-1 pl-5">
				<li>We do not host, store, upload, or distribute any movies, shows, or media files.</li>
				<li>
					All listings and links are fetched in real time from publicly available third-party
					websites.
				</li>
				<li>
					We have no control over external websites and are not responsible for their content,
					policies, or availability.
				</li>
				<li>
					You are solely responsible for complying with the copyright laws in your country. Please
					support creators by using official streaming and purchasing platforms.
				</li>
			</ul>
		</section>

		<section class="space-y-2 border-t border-slate-700 pt-4">
			<h2 class="text-base font-semibold text-slate-100">DMCA &amp; Takedown</h2>
			<p>
				Because no files are stored on our servers, copyright owners should send removal requests
				directly to the third-party websites and file hosts where the content is hosted.
			</p>
			<p>
				If you are a copyright owner or authorized representative and have a concern regarding this
				site, please contact us via our
				<a
					href="https://github.com/lalshubham/moviesmod-downloader/issues"
					target="_blank"
					rel="external noopener noreferrer"
					class="underline"
				>
					GitHub repository
				</a>
				and we will respond promptly.
			</p>
		</section>
	</article>
</main>
