import type { PageServerLoad } from './$types';
import { error, redirect } from '@sveltejs/kit';
import { getDriveseedPage } from '#lib/server/driveseed.ts';

export const load: PageServerLoad = async ({ url, request, setHeaders }) => {
	const targetUrl = url.searchParams.get('url')?.trim();
	if (!targetUrl || !targetUrl.startsWith('http')) {
		error(400, 'Invalid URL.');
	}

	const data = await getDriveseedPage(targetUrl, request.signal);
	if (data.redirectTo) {
		redirect(303, `/driveseed?url=${encodeURIComponent(data.redirectTo)}`);
	}

	if (!data.pending) {
		setHeaders({ 'cache-control': 'private, max-age=300' });
	}

	return data;
};
