import { httpText } from './http.ts';

const HTTP2_REGEX = /name="_lp_http2"\s+value="([^"]+)"/;
const REDIRECT_REGEX = /window\.location\.replace\("([^"]+)"\)/;

export async function resolveNaukriUrl(url: string, signal?: AbortSignal): Promise<string> {
	const parsed = new URL(url);
	const sid = parsed.searchParams.get('sid');
	if (!sid) throw new Error('Missing Naukri sid parameter.');

	const { origin } = parsed;

	const html1 = await httpText(`${origin}/`, {
		method: 'POST',
		headers: {
			'Content-Type': 'application/x-www-form-urlencoded',
			Origin: 'null',
			Cookie: 'lp_ck_test=1',
			'Sec-Fetch-Site': 'same-origin'
		},
		body: new URLSearchParams({ _lp_http: sid }),
		signal
	});

	const http2 = HTTP2_REGEX.exec(html1)?.[1];
	if (!http2) throw new Error('Missing _lp_http2 token.');

	const key = 'lp-1';
	const html2 = await httpText(`${origin}/?lp_go=${key}`, {
		headers: {
			Referer: `${origin}/`,
			Cookie: `${key}=${http2}`,
			'Sec-Fetch-Site': 'same-origin'
		},
		signal
	});

	const finalUrl = REDIRECT_REGEX.exec(html2)?.[1]?.replaceAll('\\/', '/');
	if (!finalUrl) throw new Error('Missing redirect URL.');

	return finalUrl;
}
