import { resolveNaukriUrl } from './naukri.ts';
import { httpText, httpFetch } from './http.ts';
import { error } from '@sveltejs/kit';

export interface DriveseedLink {
	label: string;
	url: string;
	internal: boolean;
}

export interface PendingCloud {
	message: string;
	delay: number;
	nextUrl?: string;
}

export interface DriveseedPage {
	links: DriveseedLink[];
	pending?: PendingCloud;
	redirectTo?: string;
	downloadUrl?: string;
}

const REDIRECT_REGEX = /window\.location\.replace\("([^"]+)"\)/;
const ANCHOR_REGEX = /<a\s([^>]*)>([\s\S]*?)<\/a>/gi;
const HREF_REGEX = /\bhref=["']([^"']+)["']/i;
const BTN_REGEX = /\bclass=["'][^"']*\bbtn\b/i;
const CLOUD_KEY_REGEX = /formData\.append\(\s*['"]key['"]\s*,\s*['"]([^'"]+)['"]\s*\)/i;
const REFRESH_REGEX = /^(\d+)(?:\s*;\s*url=(.+))?$/i;
const ALERT_REGEX = /<div\b[^>]*\balert\b[^>]*>([\s\S]*?)<\/div>/i;

export async function getDriveseedPage(url: string, signal?: AbortSignal): Promise<DriveseedPage> {
	const initial = new URL(url);

	try {
		const parsed = initial.hostname.includes('thenaukriadda')
			? new URL(await resolveNaukriUrl(initial.href, signal))
			: initial;

		if (parsed.pathname.startsWith('/file/') || parsed.pathname.startsWith('/list/')) {
			return parseDrivePage(await httpText(parsed.href, { signal }), parsed.origin);
		}

		if (parsed.pathname.startsWith('/zfile/')) {
			return await getZfilePage(parsed, signal);
		}

		const html = await httpText(parsed.href, {
			headers: { 'Sec-Fetch-Site': 'cross-site' },
			signal
		});
		const filePath = REDIRECT_REGEX.exec(html)?.[1];
		if (!filePath) throw new Error('Missing DriveSeed file path.');

		const fileUrl = new URL(filePath, parsed.origin);
		const fileHtml = await httpText(fileUrl.href, {
			headers: { Referer: parsed.href, 'Sec-Fetch-Site': 'same-origin' },
			signal
		});
		return parseDrivePage(fileHtml, fileUrl.origin);
	} catch (err) {
		if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
			error(504, 'Request timed out.');
		}
		throw err;
	}
}

function parseDrivePage(html: string, origin: string): DriveseedPage {
	const cardBody = html.split('<div class="card-body">')[1]?.split('id="pages"')[0] ?? '';

	const links: DriveseedLink[] = [];
	for (const match of cardBody.matchAll(ANCHOR_REGEX)) {
		const attrs = match[1] ?? '';
		const rawHref = HREF_REGEX.exec(attrs)?.[1]?.replaceAll('&amp;', '&');
		if (!rawHref || rawHref.startsWith('/login')) continue;

		const resolved = new URL(rawHref, origin);
		const isSameOrigin = resolved.origin === origin;
		const isFileLink = isSameOrigin && resolved.pathname.startsWith('/file/');
		if (!BTN_REGEX.test(attrs) && !isFileLink) continue;

		const label = stripTags(match[2] ?? '');
		if (!label) continue;

		links.push({
			label,
			url: resolved.href,
			internal: isFileLink || (isSameOrigin && resolved.pathname.startsWith('/zfile/'))
		});
	}

	return { links };
}

function stripTags(html: string): string {
	return html
		.replace(/<[^>]+>/g, '')
		.replace(/\s+/g, ' ')
		.trim();
}

async function getZfilePage(parsed: URL, signal?: AbortSignal): Promise<DriveseedPage> {
	const hasToken = parsed.searchParams.has('token');
	const res = await httpFetch(parsed.href, {
		headers: hasToken
			? { Referer: `${parsed.origin}${parsed.pathname}`, 'Sec-Fetch-Site': 'same-origin' }
			: undefined,
		signal
	});
	const html = await res.text();

	const page = parseDrivePage(html, parsed.origin);
	const downloadLink = page.links.find((link) => !link.internal);
	if (downloadLink) return { links: [], downloadUrl: downloadLink.url };
	if (page.links.length > 0) return page;

	if (html.includes('id="cloud"')) {
		return generateCloudLink(parsed, html, res.headers.get('set-cookie'), signal);
	}

	return parsePendingTransfer(parsed, html, res.headers.get('refresh')) ?? page;
}

async function generateCloudLink(
	parsed: URL,
	html: string,
	setCookie: string | null,
	signal?: AbortSignal
): Promise<DriveseedPage> {
	const key = CLOUD_KEY_REGEX.exec(html)?.[1];
	if (!key) throw new Error('Missing DriveSeed cloud key.');

	const formData = new FormData();
	formData.append('action', 'cloud');
	formData.append('key', key);
	formData.append('action_token', '');

	const headers: Record<string, string> = {
		Accept: '*/*',
		Origin: parsed.origin,
		Referer: parsed.href,
		'x-token': parsed.host,
		'Sec-Fetch-Dest': 'empty',
		'Sec-Fetch-Mode': 'cors',
		'Sec-Fetch-Site': 'same-origin'
	};
	const cookie = setCookie?.split(';')[0];
	if (cookie) headers.Cookie = cookie;

	const res = await httpFetch(parsed.href, {
		method: 'POST',
		headers,
		body: formData,
		signal
	});
	const data = (await res.json()) as { visit_url?: string; url?: string; message?: string };
	const nextRaw = data.visit_url || data.url;
	if (!nextRaw) throw new Error(data.message ?? 'Failed to generate cloud link.');

	const nextUrl = new URL(nextRaw, parsed);
	if (nextUrl.origin === parsed.origin && nextUrl.pathname.startsWith('/zfile/')) {
		return { links: [], redirectTo: nextUrl.href };
	}

	return { links: [], downloadUrl: nextUrl.href };
}

function parsePendingTransfer(
	parsed: URL,
	html: string,
	refreshHeader: string | null
): DriveseedPage | null {
	const match = refreshHeader ? REFRESH_REGEX.exec(refreshHeader.trim()) : null;
	const target = match?.[2]?.trim();
	const completed = Boolean(
		target || /Transfer Success|File Transfer Process Completed/i.test(html)
	);

	if (!completed && !match && !/fakeProgressBar|Uploading File/i.test(html)) return null;

	const delay = Number(match?.[1]) || (completed ? 3 : 5);
	return {
		links: [],
		pending: {
			message: completed
				? 'File transfer completed. Loading download link...'
				: stripTags(ALERT_REGEX.exec(html)?.[1] ?? '') || 'Generating cloud link...',
			delay,
			nextUrl: completed
				? target
					? new URL(target, parsed).href
					: `${parsed.origin}${parsed.pathname}`
				: undefined
		}
	};
}
