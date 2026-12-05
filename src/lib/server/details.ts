import { httpText } from './http.ts';

export interface DownloadLink {
	label: string;
	url: string | null;
}

export interface DownloadGroup {
	title: string;
	links: DownloadLink[];
}

export interface PostDetails {
	info: string[];
	screenshots: string[];
	downloads: DownloadGroup[];
}

const LI_REGEX = /<li\b[^>]*>([\s\S]*?)<\/li>/gi;
const IMG_REGEX = /<img\b[^>]*\bsrc=["']([^"']+)["']/gi;
const P_REGEX = /<p\b[^>]*>([\s\S]*?)<\/p>/gi;
const LINK_REGEX = /<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
const TITLE_SPLIT_REGEX = /<\/?(?:h[1-6]|p|div|hr)\b[^>]*>/i;

export async function getPostDetails(
	originUrl: string,
	slug: string,
	signal?: AbortSignal
): Promise<PostDetails> {
	const url = `${originUrl}/${encodeURIComponent(slug)}/`;
	const html = await httpText(url, {
		headers: { Referer: `${originUrl}/`, 'Sec-Fetch-Site': 'same-origin' },
		signal
	});

	const content = html.split('class="thecontent')[1]?.split('related-posts')[0] ?? html;

	const ulHtml = content.split('<ul')[1]?.split('</ul>')[0] ?? '';
	const info: string[] = [];
	for (const match of ulHtml.matchAll(LI_REGEX)) {
		const text = stripTags(match[1] ?? '');
		if (text) info.push(text);
	}

	const shotsHtml = content.split(/screenshots?/i)[1]?.split(/<hr\b|<h[234]\b/i)[0] ?? '';
	const screenshots: string[] = [];
	for (const match of shotsHtml.matchAll(IMG_REGEX)) {
		if (match[1]) screenshots.push(match[1]);
	}

	const downloads: DownloadGroup[] = [];
	let prevEnd = 0;

	for (const match of content.matchAll(P_REGEX)) {
		const body = match[1] ?? '';
		if (!body.includes('maxbutton')) continue;

		const links = parseLinks(body);
		const title = getLastText(content.slice(prevEnd, match.index));
		prevEnd = match.index + match[0].length;

		if (title && links.length > 0) {
			downloads.push({ title, links });
		}
	}

	return { info, screenshots, downloads };
}

function stripTags(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replaceAll('&nbsp;', ' ')
		.replaceAll('&amp;', '&')
		.replaceAll('&#8211;', '–')
		.replace(/\s+/g, ' ')
		.trim();
}

function parseLinks(html: string): DownloadLink[] {
	const links: DownloadLink[] = [];

	for (const match of html.matchAll(LINK_REGEX)) {
		const href = match[1] ?? '';
		const label = stripTags(match[2] ?? '');
		if (!label) continue;

		links.push({
			label,
			url: href.startsWith('http') ? href : null
		});
	}

	return links;
}

function getLastText(html: string): string {
	const chunks = html.split(TITLE_SPLIT_REGEX);
	for (let i = chunks.length - 1; i >= 0; i--) {
		const text = stripTags(chunks[i] ?? '');
		if (text) return text;
	}
	return '';
}
