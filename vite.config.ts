import adapter from '@sveltejs/adapter-vercel';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// The address the site is served from, for canonical links, the sitemap and the share image. SITE_URL wins; on
// Vercel the project's production domain is taken; anywhere else there is none and those tags are left out.
const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
const host = env.SITE_URL ?? (env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}` : null);

export default defineConfig({
	define: { __SITE_URL__: JSON.stringify(host ? host.replace(/\/$/, '') : null) },
	plugins: [
		sveltekit({
			compilerOptions: {
				// Force runes mode for the project, except for libraries. Can be removed in svelte 6.
				runes: ({ filename }) =>
					filename.split(/[/\\]/).includes('node_modules') ? undefined : true
			},

			// Every page is prerendered (src/routes/+layout.ts), so Vercel serves static files only.
			adapter: adapter()
		})
	]
});
