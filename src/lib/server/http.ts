import { error } from '@sveltejs/kit';

const TIMEOUT_MS = 10_000;

export interface HttpOptions {
	method?: 'GET' | 'POST';
	headers?: Record<string, string>;
	body?: BodyInit;
	redirect?: RequestRedirect;
	signal?: AbortSignal;
}

export async function httpFetch(url: string, opts: HttpOptions = {}): Promise<Response> {
	const timeout = AbortSignal.timeout(TIMEOUT_MS);
	const signal = opts.signal ? AbortSignal.any([opts.signal, timeout]) : timeout;

	try {
		const res = await fetch(url, {
			method: opts.method ?? 'GET',
			headers: {
				'User-Agent': 'Mozilla/5.0 (X11; Linux x86_64; rv:158.0) Gecko/20100101 Firefox/158.0',
				Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
				'Accept-Language': 'en-US,en;q=0.9',
				Connection: 'close',
				'Alt-Used': new URL(url).host,
				'Upgrade-Insecure-Requests': '1',
				'Sec-Fetch-Dest': 'document',
				'Sec-Fetch-Mode': 'navigate',
				'Sec-Fetch-Site': 'none',
				'Sec-Fetch-User': '?1',
				Priority: 'u=0, i',
				...opts.headers
			},
			body: opts.body,
			redirect: opts.redirect,
			signal
		});

		if (opts.redirect !== 'manual' && !res.ok) {
			const body = await res.text().catch(() => '');
			console.error('[httpFetch error]', {
				url,
				finalUrl: res.url,
				status: res.status,
				headers: Object.fromEntries(res.headers),
				body: body.slice(0, 500)
			});
			throw new Error(`Failed to fetch ${url} (HTTP ${res.status})`);
		}

		return res;
	} catch (err) {
		if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
			error(504, 'Request timed out.');
		}
		throw err;
	}
}

export async function httpText(url: string, opts: HttpOptions = {}): Promise<string> {
	const res = await httpFetch(url, opts);
	try {
		return await res.text();
	} catch (err) {
		if (err instanceof Error && (err.name === 'TimeoutError' || err.name === 'AbortError')) {
			error(504, 'Request timed out.');
		}
		throw err;
	}
}
