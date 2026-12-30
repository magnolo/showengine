import { site } from '#lib/site.ts';

export const prerender = true;

// Both pages, each naming the other as its translation. Without a known address the list is empty: a sitemap may
// only hold absolute links.
const pages = [
	{ path: '/', lang: 'en' },
	{ path: '/de', lang: 'de' }
];

export function GET() {
	const urls = site.url
		? pages
				.map(
					(p) =>
						`<url><loc>${site.url}${p.path}</loc>` +
						pages.map((o) => `<xhtml:link rel="alternate" hreflang="${o.lang}" href="${site.url}${o.path}"/>`).join('') +
						`</url>`
				)
				.join('')
				+ ['/changes', '/llms.txt', '/llms-full.txt', '/de/llms-full.txt'].map((p) => `<url><loc>${site.url}${p}</loc></url>`).join('')
		: '';
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}</urlset>`,
		{ headers: { 'content-type': 'application/xml' } }
	);
}
