<script lang="ts">
	import '@fontsource-variable/inter';
	import '../app.css';
	import favicon from '#lib/assets/favicon.svg';
	import { site } from '#lib/site.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<title>{site.title}</title>
	<meta name="description" content={site.description} />
	<meta name="theme-color" content="#0a0a0b" />
	<meta name="color-scheme" content="dark" />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={site.title} />
	<meta property="og:description" content={site.description} />
	{#if site.url}
		<link rel="canonical" href={site.url} />
		<meta property="og:url" content={site.url} />
	{/if}
	<link rel="icon" href={favicon} type="image/svg+xml" />
</svelte:head>

{@render children()}
