import type { Handle } from '@sveltejs/kit/hooks';

// Sets <html lang="…"> per prerendered page (see %lang% in app.html).
export const handle: Handle = ({ event, resolve }) =>
	resolve(event, {
		transformPageChunk: ({ html }) => html.replace('%lang%', event.params.lang === 'en' ? 'en' : 'de')
	});
