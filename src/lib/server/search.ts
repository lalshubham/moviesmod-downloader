import { type PostsPage, parsePosts, parsePagination } from './posts.ts';
import { httpText } from './http.ts';

export async function searchPosts(
	originUrl: string,
	query: string,
	page = 1,
	signal?: AbortSignal
): Promise<PostsPage> {
	const encoded = new URLSearchParams({ s: query }).toString().slice(2);
	const url =
		page > 1 ? `${originUrl}/search/${encoded}/page/${page}/` : `${originUrl}/?s=${encoded}`;

	const html = await httpText(url, {
		headers: { Referer: `${originUrl}/`, 'Sec-Fetch-Site': 'same-origin' },
		signal
	});

	return {
		posts: parsePosts(html),
		pagination: parsePagination(html)
	};
}
