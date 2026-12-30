<script lang="ts">
	import '@fontsource-variable/inter';
	import '../app.css';
	import Backdrop from '#lib/Backdrop.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import { dev } from '$app/env';
	import { inject } from '@vercel/analytics';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	// Not @vercel/analytics/sveltekit: that entry (2.0.1) uses $app/stores, which SvelteKit 3 removed.
	inject({ mode: dev ? 'development' : 'production' });
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<Backdrop />

{@render children()}
