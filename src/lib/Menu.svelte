<script lang="ts">
	// The menu: a round button at the right end of the bar at the top. Opened, an LED strip drops from it: a light
	// runs down its pixels, and every fourth pixel is a section, with its name beside it. The pixel of the section the
	// reader is in burns in the accent.
	type Item = { href: string; label: string; id?: string; lang?: string; name?: string };
	let { items, current, open = $bindable(false), labels }: { items: Item[]; current: string; open?: boolean; labels: { open: string; close: string; nav: string } } = $props();

	/** Pixels from one section to the next; the section sits on the third of them. */
	const STEP = 4;
	const pixels = $derived(Array.from({ length: items.length * STEP }, (_, i) => i));

	// The page stays free to move under the open menu; moving it a good way closes the menu.
	let openedAt = 0;
	$effect(() => {
		if (open) openedAt = scrollY;
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} onscroll={() => open && Math.abs(scrollY - openedAt) > 120 && (open = false)} />

<div class="menu" class:open style="--n:{pixels.length}">
	<!-- A sheet over the page that takes the click beside the menu; it shows nothing. -->
	<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
	<div class="scrim" onclick={() => (open = false)}></div>
	<div class="strip" aria-hidden="true">
		{#each pixels as i (i)}
			{#if i % STEP !== 2}<i style="--i:{i}"></i>{/if}
		{/each}
	</div>
	<nav aria-label={labels.nav} inert={!open}>
		<ul>
			{#each items as it, k (it.href)}
				<li style="--i:{k * STEP + 2}">
					<a
						href={it.href}
						class:on={it.id !== undefined && it.id === current}
						aria-current={it.id !== undefined && it.id === current ? 'location' : undefined}
						hreflang={it.lang}
						lang={it.lang}
						onclick={() => (open = false)}><span>{it.name ?? it.label}</span></a
					>
				</li>
			{/each}
		</ul>
	</nav>
	<button type="button" class="toggle" aria-expanded={open} aria-label={open ? labels.close : labels.open} onclick={() => (open = !open)}>
		<span aria-hidden="true"><i></i><i></i><i></i></span>
	</button>
</div>

<style>
	.menu {
		/* Where the button sits: the right end of the bar in Page.svelte, measured from the window's top right. */
		--ox: calc(max(12px, (100vw - 1200px) / 2) + 30px);
		--oy: 40px;
		/* From one pixel to the next, and where the first one is. */
		--pitch: 11px;
		--top: calc(var(--oy) + 38px);
		/* The light that runs down the strip, as on the strips in the hero. */
		--run: #ff6ac8;
		--spring: cubic-bezier(0.175, 0.885, 0.32, 1.275);
	}
	.scrim {
		position: fixed;
		inset: 0;
		z-index: 20;
		pointer-events: none;
	}
	.open .scrim {
		pointer-events: auto;
	}
	/* The tape the pixels sit on: it unrolls from the button. */
	.strip {
		position: fixed;
		top: calc(var(--oy) + 18px);
		right: calc(var(--ox) - 7px);
		z-index: 21;
		width: 14px;
		height: calc(var(--n) * var(--pitch) + 26px);
		border: 1px solid rgb(255 255 255 / 0.1);
		border-radius: 0 0 7px 7px;
		background: linear-gradient(90deg, #0c0c0e, #1b1b1f 50%, #0c0c0e);
		box-shadow: 0 14px 30px -12px rgb(0 0 0 / 0.9);
		transform-origin: top;
		scale: 1 0;
		opacity: 0;
		pointer-events: none;
		transition:
			scale 0.3s var(--ease),
			opacity 0.2s var(--ease);
	}
	.open .strip {
		scale: 1 1;
		opacity: 1;
		transition:
			scale 0.45s var(--ease),
			opacity 0.15s var(--ease);
	}
	.strip i {
		position: absolute;
		top: calc(20px + var(--i) * var(--pitch) - 2.5px);
		left: 50%;
		width: 5px;
		height: 5px;
		margin-left: -2.5px;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.26);
	}
	.open .strip i {
		animation: run 0.55s var(--ease) calc(0.1s + var(--i) * 0.022s) backwards;
	}
	/* A pixel as the light passes it: off, bright and wide, then down to its resting glow. */
	@keyframes run {
		0% {
			background: rgb(255 255 255 / 0.05);
		}
		30% {
			background: #fff;
			box-shadow:
				0 0 6px 1px var(--run),
				0 0 16px 4px color-mix(in srgb, var(--run) 60%, transparent);
			scale: 1.5;
		}
		100% {
			scale: 1;
		}
	}
	ul {
		position: fixed;
		top: 0;
		right: 0;
		z-index: 22;
		margin: 0;
		padding: 0;
		list-style: none;
		pointer-events: none;
	}
	li {
		position: absolute;
		top: calc(var(--top) + var(--i) * var(--pitch));
		right: calc(var(--ox) - 6px);
		translate: 0 -50%;
		opacity: 0;
		transition: opacity 0.15s var(--ease);
	}
	.open li {
		opacity: 1;
		pointer-events: auto;
		transition: opacity 0.25s var(--ease) calc(0.1s + var(--i) * 0.022s);
	}
	/* A section: its name on a small plate, and its pixel on the strip, larger than the ones between. */
	a {
		display: flex;
		align-items: center;
		gap: 12px;
		height: 40px;
		color: var(--ink);
		font-size: 14.5px;
		font-weight: 500;
		text-decoration: none;
		white-space: nowrap;
	}
	a span {
		padding: 6px 13px;
		border: 1px solid rgb(255 255 255 / 0.09);
		border-radius: 999px;
		backdrop-filter: blur(14px);
		translate: 14px 0;
		transition:
			translate 0.45s var(--spring),
			color 0.18s var(--ease),
			border-color 0.18s var(--ease);
	}
	.open a span {
		translate: 0 0;
		transition-delay: calc(0.1s + var(--i) * 0.022s), 0s, 0s;
	}
	a::after {
		content: '';
		flex: none;
		width: 9px;
		height: 9px;
		margin-right: 1.5px;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.55);
		transition:
			background 0.18s var(--ease),
			box-shadow 0.18s var(--ease),
			scale 0.3s var(--spring);
	}
	.open a::after {
		animation: run 0.55s var(--ease) calc(0.1s + var(--i) * 0.022s) backwards;
	}
	a:hover,
	a:focus-visible {
		color: var(--ink);
	}
	a:hover span,
	a:focus-visible span {
		border-color: rgb(255 255 255 / 0.22);
	}
	a:hover::after,
	a:focus-visible::after {
		background: #fff;
		box-shadow:
			0 0 6px 1px var(--run),
			0 0 18px 5px color-mix(in srgb, var(--run) 55%, transparent);
		scale: 1.25;
	}
	a.on {
		color: var(--accent);
	}
	a.on span {
		border-color: color-mix(in srgb, var(--accent) 45%, transparent);
	}
	a.on::after {
		background: var(--accent);
		box-shadow:
			0 0 6px 1px var(--accent),
			0 0 18px 5px color-mix(in srgb, var(--accent) 50%, transparent);
	}
	a:focus-visible {
		outline: none;
	}
	a:focus-visible span {
		outline: 2px solid var(--accent);
		outline-offset: 2px;
	}
	.toggle {
		position: fixed;
		top: calc(var(--oy) - 21px);
		right: calc(var(--ox) - 21px);
		z-index: 23;
		display: grid;
		place-items: center;
		width: 42px;
		height: 42px;
		padding: 0;
		border: 0;
		border-radius: 50%;
		background: var(--accent);
		color: var(--accent-ink);
		cursor: pointer;
		transition:
			scale 0.3s var(--spring),
			box-shadow 0.3s var(--ease);
	}
	.toggle:hover,
	.open .toggle {
		scale: 1.08;
		box-shadow: 0 0 22px -4px color-mix(in srgb, var(--accent) 70%, transparent);
	}
	.toggle:focus-visible {
		outline: 2px solid var(--accent);
		outline-offset: 3px;
	}
	.toggle span {
		position: relative;
		width: 18px;
		height: 14px;
	}
	.toggle i {
		position: absolute;
		left: 0;
		width: 100%;
		height: 2px;
		border-radius: 2px;
		background: currentColor;
		transition:
			translate 0.35s var(--spring),
			rotate 0.35s var(--spring),
			opacity 0.2s var(--ease);
	}
	.toggle i:nth-child(1) {
		top: 0;
	}
	.toggle i:nth-child(2) {
		top: 6px;
	}
	.toggle i:nth-child(3) {
		top: 12px;
	}
	.open .toggle i:nth-child(1) {
		translate: 0 6px;
		rotate: 45deg;
	}
	.open .toggle i:nth-child(2) {
		opacity: 0;
	}
	.open .toggle i:nth-child(3) {
		translate: 0 -6px;
		rotate: -45deg;
	}
	@media (prefers-reduced-motion: reduce) {
		.strip,
		.open .strip,
		li,
		.open li,
		a span,
		.toggle,
		.toggle i {
			transition: none;
		}
		.open .strip i,
		.open a::after {
			animation: none;
		}
	}
</style>
