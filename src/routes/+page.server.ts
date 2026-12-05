import type { PageServerLoad } from './$types';
import { getOriginUrl } from '#lib/server/origin.ts';
import { searchPosts } from '#lib/server/search.ts';
import { getPosts } from '#lib/server/posts.ts';

export const load: PageServerLoad = async ({ url, cookies, request, setHeaders }) => {
	const query = url.searchParams.get('s')?.trim() ?? '';
	const rawPage = Number(url.searchParams.get('page'));
	const page = Number.isInteger(rawPage) && rawPage > 1 ? rawPage : 1;

	const originUrl = await getOriginUrl(cookies, request.signal);
	const { posts, pagination } = query
		? await searchPosts(originUrl, query, page, request.signal)
		: await getPosts(originUrl, page, request.signal);

	setHeaders({ 'cache-control': 'private, max-age=60' });

	return { query, posts, pagination };
};
