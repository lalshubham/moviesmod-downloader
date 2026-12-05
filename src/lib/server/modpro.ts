import { httpText } from './http.ts';

export interface ModproLink {
	label: string;
	url: string;
}

export interface ModproPage {
	title: string;
	links: ModproLink[];
}

const HIDDEN_REGEX = /\.(maxbutton-\d+)\b[^{]*\{[^}]*display\s*:\s*none/gi;
const CONTENT_REGEX = /class=["']?entry-content["']?[^>]*>/i;
const ANCHOR_REGEX = /<a\s([^>]*)>([\s\S]*?)<\/a>/gi;
const HREF_REGEX = /\bhref=["']([^"']+)["']/i;

export async function getModproLinks(url: string, signal?: AbortSignal): Promise<ModproPage> {
	const html = await httpText(url, { signal });

	const titles = html.split('<title>');
	const rawTitle = (titles[2] ?? titles[1] ?? '').split('</title>')[0] ?? '';
	const title = rawTitle.replaceAll('&#8211;', '–').replace(/\s+/g, ' ').trim();

	const customCss = html.split('wp-custom-css')[1]?.split('</style>')[0] ?? '';
	const hiddenButtons: string[] = [];
	for (const match of customCss.matchAll(HIDDEN_REGEX)) {
		if (match[1]) hiddenButtons.push(match[1]);
	}

	const content = html.split(CONTENT_REGEX)[1]?.split('<div class="alert')[0] ?? '';

	const links: ModproLink[] = [];
	for (const match of content.matchAll(ANCHOR_REGEX)) {
		const attrs = match[1] ?? '';
		if (hiddenButtons.some((cls) => attrs.includes(`${cls} `) || attrs.includes(`${cls}"`))) {
			continue;
		}

		const href = HREF_REGEX.exec(attrs)?.[1] ?? '';
		const label = (match[2] ?? '')
			.replace(/<[^>]+>/g, '')
			.replace(/\s+/g, ' ')
			.trim();
		if (!href.startsWith('http') || !label) continue;

		links.push({ label, url: href });
	}

	return { title, links };
}
