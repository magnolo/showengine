import { en } from '#lib/content/en.ts';
import { at, text } from '#lib/llms.ts';
import { version } from '#lib/changes/version.ts';
import { site } from '#lib/site.ts';

export const prerender = true;

// The index for language models, in the llms.txt form: a title, a summary, and links to the text itself.
export function GET() {
	const t = en;
	return text(
		[
			`# ${site.name}`,
			`> ${t.meta.description}`,
			`${site.name} is software plus two purpose-built cases. It takes one audio input, follows tempo, beat, energy and the structure of the music, and a director chooses looks for addressable LED strips behind stock WLED controllers. This site is its presentation page, in English and German. Figures on it were measured and say on what; the animation at the top of the page is a sketch written for the page, not the engine.`,
			'## Pages',
			[`- [${t.meta.title}](${at('/')}): the page in English`, `- [GlitterMachine – eine Lichtshow, die zuhört](${at('/de')}): the page in German`, `- [What changed](${at('/changes')}): the changes up to version ${version}, with what they were measured to bring and cost, in English`].join('\n'),
			'## Full text',
			[
				`- [The whole page as Markdown, English](${at('/llms-full.txt')}): every section in reading order`,
				`- [The whole page as Markdown, German](${at('/de/llms-full.txt')}): the same in German`
			].join('\n'),
			'## Sections',
			[
				`- [${t.how.eyebrow}](${at('/#how')}): ${t.how.h2}`,
				`- [${t.night.eyebrow}](${at('/#night')}): ${t.night.h2}`,
				`- [${t.measured.eyebrow}](${at('/#measured')}): ${t.measured.h2}`,
				`- [${t.tempo.eyebrow}](${at('/#tempo')}): ${t.tempo.h2}`,
				`- [${t.hardware.eyebrow}](${at('/#hardware')}): ${t.hardware.h2}`,
				`- [${t.state.eyebrow}](${at('/#principles')}): ${t.state.h2}`
			].join('\n'),
			'## Optional',
			`- [Sitemap](${at('/sitemap.xml')})`
		].join('\n\n') + '\n'
	);
}
