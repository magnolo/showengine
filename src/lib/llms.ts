// The page as plain Markdown, for language models and anything else that reads text and not layout. It is built
// from the same content objects as the page, so the two cannot drift apart.
import type { Content } from './content/en.ts';
import { site } from './site.ts';

/** An address on this site: absolute where the build knows the site's address, otherwise from the root. */
export const at = (path: string) => (site.url ?? '') + path;

const list = (items: string[]) => items.map((i) => `- ${i}`).join('\n');
const named = (items: { name: string; text: string; note?: string }[]) =>
	list(items.map((i) => `**${i.name}**${i.note ? ` (${i.note})` : ''}: ${i.text}`));

/** Everything the page says, in reading order. */
export function fullText(t: Content): string {
	const h = t.hardware;
	return [
		`# ${t.meta.title}`,
		`> ${t.meta.description}`,
		t.hero.sub,

		`## ${t.how.h2}`,
		t.how.intro,
		...t.how.steps.map((s) => `### ${s.verb}: ${s.title}\n\n${s.body}\n\n${list(s.list)}`),

		`## ${t.night.h2}`,
		t.night.intro,
		t.night.arc.desc,
		t.night.caption,

		`## ${t.measured.h2}`,
		t.measured.intro,
		list(t.measured.items.map((m) => `**${m.figure} ${m.unit}**: ${m.text} (${m.where})`)),

		`## ${t.run.h2}`,
		t.run.intro,
		t.run.intro2,
		named(t.run.places),

		`## ${t.tempo.h2}`,
		t.tempo.intro,
		t.tempo.intro2,
		named(t.tempo.sources),

		`## ${h.h2}`,
		h.intro,
		named(h.items),
		`### ${h.cases.title}`,
		h.cases.intro,
		named(h.cases.items),
		`### ${h.room.title}`,
		named(h.room.items),

		`## ${t.open.h2}`,
		t.open.p1,
		t.open.p2,

		`## ${t.state.h2}`,
		t.state.intro,
		list(t.state.principles),

		'---',
		t.stage.note,
		t.footer.marks
	].join('\n\n') + '\n';
}

export const text = (body: string) => new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } });
