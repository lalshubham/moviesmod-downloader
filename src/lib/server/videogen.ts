import { httpFetch } from './http.ts';

export async function getVideogenUrl(url: string, signal?: AbortSignal): Promise<string> {
	const res = await httpFetch(url, { redirect: 'manual', signal });
	const location = res.headers.get('location');
	await res.body?.cancel();

	if (res.status < 300 || res.status >= 400 || !location) {
		throw new Error(`Expected redirect from ${new URL(url).host} (HTTP ${res.status})`);
	}

	const downloadUrl = new URL(location, url).searchParams.get('url');
	if (!downloadUrl || !downloadUrl.startsWith('http')) {
		throw new Error('Download URL not found in redirect.');
	}

	return downloadUrl;
}
