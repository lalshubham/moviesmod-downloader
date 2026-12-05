import type { PageServerLoad } from './$types';
import { getOriginUrl } from '#lib/server/origin.ts';
import { getPostDetails } from '#lib/server/details.ts';

export const load: PageServerLoad = async ({ params, cookies, request, setHeaders }) => {
	const originUrl = await getOriginUrl(cookies, request.signal);
	const post = await getPostDetails(originUrl, params.slug, request.signal);

	setHeaders({ 'cache-control': 'private, max-age=300' });

	return { post };
};
