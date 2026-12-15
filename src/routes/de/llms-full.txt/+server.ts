import { de } from '#lib/content/de.ts';
import { fullText, text } from '#lib/llms.ts';

export const prerender = true;

export const GET = () => text(fullText(de));
