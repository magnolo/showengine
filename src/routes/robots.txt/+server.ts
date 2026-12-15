import { site } from '#lib/site.ts';

export const prerender = true;

// Crawlers that read for language models and AI search, named one by one: the page may be read, quoted and
// answered from. The general rule already allows them; naming them leaves no doubt about the intent.
const AI = [
	'GPTBot',
	'OAI-SearchBot',
	'ChatGPT-User',
	'ClaudeBot',
	'Claude-User',
	'Claude-SearchBot',
	'PerplexityBot',
	'Perplexity-User',
	'Google-Extended',
	'Applebot-Extended',
	'Amazonbot',
	'meta-externalagent',
	'CCBot',
	'DuckAssistBot',
	'MistralAI-User',
	'cohere-ai',
	'Bytespider'
];

export function GET() {
	const lines = ['User-agent: *', 'Allow: /', '', ...AI.map((a) => `User-agent: ${a}`), 'Allow: /'];
	if (site.url) lines.push('', `Sitemap: ${site.url}/sitemap.xml`);
	lines.push('', '# For language models: /llms.txt is the index, /llms-full.txt the whole page as Markdown.');
	return new Response(lines.join('\n') + '\n', { headers: { 'content-type': 'text/plain' } });
}
