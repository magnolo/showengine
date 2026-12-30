<script lang="ts">
	// What changed in the engine, as its own page. The text is written in showengine: see the README.
	import { onMount } from 'svelte';
	import content from '#lib/changes/content.html?raw';
	import '#lib/changes/changes.css';
	import { draw } from '#lib/changes/draw.js';
	import { version } from '#lib/changes/version.ts';
	import { en } from '#lib/content/en.ts';
	import Menu from '#lib/Menu.svelte';
	import Share from '#lib/Share.svelte';
	import { site } from '#lib/site.ts';

	const title = `${site.name} ${version}: what changed`;
	const description = 'What changed in the show engine, what each change was measured to bring, and what it cost.';
	const items = [...content.matchAll(/<section id="([\w-]+)"[^>]*data-nav="([^"]+)"/g)].map(([, id, label]) => ({ href: `#${id}`, id, label }));

	let root: HTMLElement;
	let current = $state('');
	onMount(() => {
		const io = new IntersectionObserver(
			(entries) => {
				for (const e of entries) if (e.isIntersecting) current = e.target.id;
			},
			{ rootMargin: '-45% 0px -50% 0px' }
		);
		for (const el of root.querySelectorAll('section[id]')) io.observe(el);
		const stop = draw(root);
		return () => {
			io.disconnect();
			stop();
		};
	});
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<meta property="og:type" content="article" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:site_name" content={site.name} />
	<meta name="twitter:card" content="summary_large_image" />
	{#if site.url}
		<link rel="canonical" href="{site.url}/changes" />
		<meta property="og:url" content="{site.url}/changes" />
		<meta property="og:image" content="{site.url}/og.png" />
	{/if}
</svelte:head>

{#snippet mark()}<span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>{/snippet}

<header class="nav">
	<a class="brand" href="/">{@render mark()}{site.name}</a>
	<span class="ver">{version}</span>
</header>
<Menu {items} {current} labels={{ open: en.nav.menu, close: en.nav.close, nav: en.nav.sections }} />

<div class="changes" bind:this={root}>
	<!-- eslint-disable-next-line svelte/no-at-html-tags -->
	<main id="top">{@html content}</main>
	<footer>
		<Share {title} path="/changes" t={en.share} />
		<span><a href="/">Back to {site.name}</a></span>
		<span>Every figure comes from the engine’s own measurements, or from replays of recorded sets.</span>
	</footer>
</div>

<style>
	/* The bar at the top, as on the main page. */
	.nav {
		position: fixed;
		top: 12px;
		left: 50%;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: space-between;
		width: min(1200px, 100% - 24px);
		height: 56px;
		padding: 0 64px 0 20px;
		translate: -50% 0;
		border: 1px solid rgb(255 255 255 / 0.13);
		border-radius: 999px;
		backdrop-filter: blur(18px);
		box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.08);
	}
	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		color: var(--ink);
		font-weight: 600;
		letter-spacing: -0.02em;
		text-decoration: none;
	}
	.mark {
		display: inline-flex;
		align-items: center;
		gap: 2.5px;
		height: 18px;
	}
	.mark i {
		width: 3px;
		height: 4px;
		border-radius: 2px;
		background: var(--accent);
		opacity: 0.4;
	}
	.mark i:nth-child(even) {
		height: 10px;
		opacity: 0.65;
	}
	.mark i:nth-child(3) {
		height: 18px;
		opacity: 1;
	}
	.ver {
		padding: 4px 12px;
		border: 1px solid rgb(255 255 255 / 0.09);
		border-radius: 999px;
		color: var(--muted);
		font-size: 12.5px;
		font-weight: 600;
	}
</style>
