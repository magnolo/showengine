import { en } from '#lib/content/en.ts';
import { fullText, text } from '#lib/llms.ts';

export const prerender = true;

export const GET = () => text(fullText(en));
