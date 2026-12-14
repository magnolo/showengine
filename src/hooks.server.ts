import type { Handle } from '@sveltejs/kit/hooks';

// <html lang> follows the route: /de is German, everything else English.
export const handle: Handle = ({ event, resolve }) => {
	const lang = event.url.pathname === '/de' || event.url.pathname.startsWith('/de/') ? 'de' : 'en';
	return resolve(event, { transformPageChunk: ({ html }) => html.replace('%lang%', lang) });
};
