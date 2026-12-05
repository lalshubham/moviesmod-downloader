import { httpText } from './http.ts';

export interface Post {
	id: string;
	slug: string;
	title: string;
	image: string;
}

export interface PaginationItem {
	label: string;
	page: number | null;
	current: boolean;
}

export interface PostsPage {
	posts: Post[];
	pagination: PaginationItem[];
}

const ARTICLE_REGEX = /<article\b[^>]*\bid=["'](post-\d+)["'][^>]*>([\s\S]*?)<\/article>/gi;
const HREF_REGEX = /\bhref=["']([^"']+)["']/i;
const TITLE_REGEX = /<h2\b[^>]*>[\s\S]*?<a\b[^>]*>([\s\S]*?)<\/a>[\s\S]*?<\/h2>/i;
const IMG_REGEX = /<img\b[^>]*\bsrc=["']([^"']+)["']/i;
const NAV_LINKS_REGEX = /<div\s+class=["']nav-links["']>([\s\S]*?)<\/div>/i;
const PAGE_LINK_REGEX = /<(a|span)\b([^>]*)>([\s\S]*?)<\/\1>/gi;
const PAGE_NUM_REGEX = /\/page\/(\d+)/i;

export async function getPosts(
	originUrl: string,
	page = 1,
	signal?: AbortSignal
): Promise<PostsPage> {
	const isHome = page <= 1;
	const url = isHome ? `${originUrl}/` : `${originUrl}/page/${page}/`;

	const html = await httpText(url, {
		headers: isHome ? undefined : { Referer: `${originUrl}/`, 'Sec-Fetch-Site': 'same-origin' },
		signal
	});

	return {
		posts: parsePosts(html),
		pagination: parsePagination(html)
	};
}

export function parsePosts(html: string): Post[] {
	const posts: Post[] = [];

	for (const match of html.matchAll(ARTICLE_REGEX)) {
		const id = match[1];
		const body = match[2];
		if (!id || !body) continue;

		const href = HREF_REGEX.exec(body)?.[1];
		const title = TITLE_REGEX.exec(body)?.[1]?.trim();
		if (!href || !title) continue;

		const slug = new URL(href).pathname.replace(/^\/|\/$/g, '');
		if (!slug) continue;

		const image = IMG_REGEX.exec(body)?.[1] ?? '';

		posts.push({ id, slug, title, image });
	}

	return posts;
}

export function parsePagination(html: string): PaginationItem[] {
	const nav = NAV_LINKS_REGEX.exec(html)?.[1];
	if (!nav) return [];

	const items: PaginationItem[] = [];

	for (const match of nav.matchAll(PAGE_LINK_REGEX)) {
		const tag = match[1];
		const attrs = match[2] ?? '';
		const label = attrs.includes('dots') ? '...' : (match[3] ?? '').trim();
		if (!label) continue;

		const href = tag === 'a' ? HREF_REGEX.exec(attrs)?.[1] : undefined;
		const page = href ? Number(PAGE_NUM_REGEX.exec(href)?.[1] ?? 1) : null;

		items.push({
			label,
			page,
			current: attrs.includes('current')
		});
	}

	return items;
}
