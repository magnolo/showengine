<script lang="ts">
	import '@fontsource-variable/inter';
	import '../app.css';
	import Backdrop from '#lib/Backdrop.svelte';
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} type="image/svg+xml" />
	<link rel="apple-touch-icon" href="/apple-touch-icon.png" />
</svelte:head>

<Backdrop />

{@render children()}
