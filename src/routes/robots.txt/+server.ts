import { site } from '#lib/site.ts';

export const prerender = true;

export function GET() {
	const lines = ['User-agent: *', 'Disallow:'];
	if (site.url) lines.push('', `Sitemap: ${site.url}/sitemap.xml`);
	return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain' } });
}
