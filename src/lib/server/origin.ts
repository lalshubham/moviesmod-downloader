import type { Cookies } from '@sveltejs/kit';
import { httpText } from './http.ts';

const ORIGIN_COOKIE = 'origin_url';
const MODLIST_URL = 'https://modlist.in/?type=hollywood';
const REFRESH_REGEX = /<meta\s+http-equiv=["']refresh["']\s+content=["'][^"']*url=([^"'\s]+)["']/i;

export async function getOriginUrl(cookies: Cookies, signal?: AbortSignal): Promise<string> {
	const saved = cookies.get(ORIGIN_COOKIE);
	if (saved) return saved;

	const html = await httpText(MODLIST_URL, { signal });
	const match = REFRESH_REGEX.exec(html);
	if (!match?.[1]) {
		throw new Error('Redirect URL not found in modlist response.');
	}

	const originUrl = new URL(match[1]).origin;

	cookies.set(ORIGIN_COOKIE, originUrl, {
		path: '/',
		httpOnly: true,
		sameSite: 'lax',
		maxAge: 60 * 60 * 24
	});

	return originUrl;
}
