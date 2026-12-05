import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import { getVideogenUrl } from '#lib/server/videogen.ts';

export const load: PageServerLoad = async ({ url, request, setHeaders }) => {
	const targetUrl = url.searchParams.get('url')?.trim();
	if (!targetUrl || !targetUrl.startsWith('http')) {
		error(400, 'Invalid URL.');
	}

	const downloadUrl = await getVideogenUrl(targetUrl, request.signal);
	setHeaders({ 'cache-control': 'private, max-age=300' });

	return { downloadUrl };
};
