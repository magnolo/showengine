<script lang="ts">
	// The whole page, in the language it is given. The routes (/ and /de) only choose the content.
	import CaseViewer from './CaseViewer.svelte';
	import NightArc from './NightArc.svelte';
	import Stage from './Stage.svelte';
	import type { Content } from './content/en.ts';
	import { site } from './site.ts';

	let { t }: { t: Content } = $props();

</script>

<svelte:head>
	<title>{t.meta.title}</title>
	<meta name="description" content={t.meta.description} />
	<meta property="og:type" content="website" />
	<meta property="og:title" content={t.meta.title} />
	<meta property="og:description" content={t.meta.description} />
	<meta property="og:locale" content={t.lang === 'de' ? 'de_DE' : 'en_GB'} />
	{#if site.url}
		<link rel="canonical" href="{site.url}{t.home}" />
		<meta property="og:url" content="{site.url}{t.home}" />
		<link rel="alternate" hreflang={t.lang} href="{site.url}{t.home}" />
		<link rel="alternate" hreflang={t.other.lang} href="{site.url}{t.other.href}" />
	{/if}
</svelte:head>

<header class="nav">
	<a class="brand" href={t.home} aria-label={t.nav.top}>
		<span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
		{site.name}
	</a>
	<nav aria-label={t.nav.sections}>
		<a href="#how">{t.nav.how}</a>
		<a href="#night">{t.nav.night}</a>
		<a href="#measured">{t.nav.measured}</a>
		<a href="#tempo">{t.nav.tempo}</a>
		<a href="#hardware">{t.nav.hardware}</a>
		<a href="#principles">{t.nav.state}</a>
		{#if site.repoUrl}<a href={site.repoUrl} rel="noreferrer">{t.nav.source}</a>{/if}
	</nav>
	<div class="tools">
		<a class="tool" href={t.other.href} hreflang={t.other.lang} lang={t.other.lang} aria-label={t.other.aria}>{t.other.label}</a>
	</div>
</header>

<main>
	<section class="hero">
		<Stage t={t.stage}>
			<div class="lede">
				<p class="eyebrow">{t.hero.eyebrow}</p>
				<h1>{t.hero.h1}</h1>
				<p class="sub">{t.hero.sub}</p>
				<div class="cta">
					<a class="button primary" href="#how">{t.hero.cta}</a>
					<a class="button" href="#hardware">{t.hero.cta2}</a>
				</div>
			</div>
		</Stage>
	</section>

	<section id="how" class="block">
		<div class="head">
			<p class="eyebrow">{t.how.eyebrow}</p>
			<h2>{t.how.h2}</h2>
			<p class="intro">{t.how.intro}</p>
		</div>
		<ol class="steps">
			{#each t.how.steps as s (s.n)}
				<li class="card">
					<p class="step"><span class="mono">{s.n}</span> {s.verb}</p>
					<h3>{s.title}</h3>
					<p class="body">{s.body}</p>
					<ul>
						{#each s.list as item (item)}<li>{item}</li>{/each}
					</ul>
				</li>
			{/each}
		</ol>
	</section>

	<section id="night" class="block">
		<div class="head">
			<p class="eyebrow">{t.night.eyebrow}</p>
			<h2>{t.night.h2}</h2>
			<p class="intro">{t.night.intro}</p>
		</div>
		<figure class="card arc">
			<NightArc t={t.night.arc} />
			<figcaption>{t.night.caption}</figcaption>
		</figure>
	</section>

	<section id="measured" class="block">
		<div class="head">
			<p class="eyebrow">{t.measured.eyebrow}</p>
			<h2>{t.measured.h2}</h2>
			<p class="intro">{t.measured.intro}</p>
		</div>
		<ul class="figures">
			{#each t.measured.items as m (m.unit)}
				<li class="card">
					<p class="figure">{m.figure}<span>{m.unit}</span></p>
					<p class="body">{m.text}</p>
					<p class="where mono">{m.where}</p>
				</li>
			{/each}
		</ul>
	</section>

	<section id="run" class="block split">
		<div class="head">
			<p class="eyebrow">{t.run.eyebrow}</p>
			<h2>{t.run.h2}</h2>
			<p class="intro">{t.run.intro}</p>
			<p class="intro">{t.run.intro2}</p>
		</div>
		<div class="side">
			<pre class="card term" aria-label={t.run.termAria}><code><span class="c">{t.run.comments[0]}</span>
pnpm engine play set.mp3

<span class="c">{t.run.comments[1]}</span>
pnpm engine simulate set.mp3 --arc-at 180 --run night.jsonl

<span class="c">{t.run.comments[2]}</span>
pnpm engine live --config show.json</code></pre>
			<ul class="places">
				{#each t.run.places as p (p.name)}
					<li><strong>{p.name}</strong><span>{p.text}</span></li>
				{/each}
			</ul>
		</div>
	</section>

	<section id="tempo" class="block split">
		<div class="head">
			<p class="eyebrow">{t.tempo.eyebrow}</p>
			<h2>{t.tempo.h2}</h2>
			<p class="intro">{t.tempo.intro}</p>
			<p class="intro">{t.tempo.intro2}</p>
		</div>
		<ul class="sources">
			{#each t.tempo.sources as s (s.name)}
				<li>
					<h3>{s.name}{#if s.note}<span class="note">{s.note}</span>{/if}</h3>
					<p class="body">{s.text}</p>
				</li>
			{/each}
		</ul>
	</section>

	<section id="hardware" class="block">
		<div class="head">
			<p class="eyebrow">{t.hardware.eyebrow}</p>
			<h2>{t.hardware.h2}</h2>
			<p class="intro">{t.hardware.intro}</p>
		</div>
		<ul class="grid">
			{#each t.hardware.items as h (h.name)}
				<li>
					<h3>{h.name}</h3>
					<p class="body">{h.text}</p>
				</li>
			{/each}
		</ul>

		<div class="cases">
			<div class="cases-head">
				<h3>{t.hardware.cases.title}</h3>
				<p class="body">{t.hardware.cases.intro}</p>
			</div>
			<CaseViewer t={t.hardware.cases} />
		</div>

		<div class="room">
			<div class="cases-head">
				<h3>{t.hardware.room.title}</h3>
				<p class="body">{t.hardware.room.intro}</p>
			</div>
			<ul class="grid">
				{#each t.hardware.room.items as h (h.name)}
					<li>
						<h3>{h.name}</h3>
						<p class="body">{h.text}</p>
					</li>
				{/each}
			</ul>
		</div>
	</section>

	<section id="open" class="block split">
		<div class="head">
			<p class="eyebrow">{t.open.eyebrow}</p>
			<h2>{t.open.h2}</h2>
		</div>
		<div class="side prose">
			<p>{t.open.p1}</p>
			<p>{t.open.p2}</p>
			{#if site.repoUrl}
				<p><a class="button" href={site.repoUrl} rel="noreferrer">{t.open.cta}</a></p>
			{/if}
		</div>
	</section>

	<section id="principles" class="block">
		<div class="state card">
			<div>
				<p class="eyebrow">{t.state.eyebrow}</p>
				<h2>{t.state.h2}</h2>
				<p class="intro">{t.state.intro}</p>
			</div>
			<ul class="principles">
				{#each t.state.principles as p (p)}<li>{p}</li>{/each}
			</ul>
		</div>
	</section>
</main>

<footer>
	<p>
		<span class="brand"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>{site.name}</span>
		<span class="dim">{t.footer.tagline}</span>
	</p>
	<p class="dim">
		{#if site.contactEmail}<a href="mailto:{site.contactEmail}">{site.contactEmail}</a> · {/if}
		{#if site.repoUrl}<a href={site.repoUrl} rel="noreferrer">{t.nav.source}</a> · {/if}
		{t.footer.marks}
	</p>
</footer>

<style>
	/* Navigation */
	.nav {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 10;
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 24px;
		height: 60px;
		padding: 0 max(24px, (100% - 1160px) / 2);
		background: color-mix(in srgb, var(--bg) 72%, transparent);
		backdrop-filter: blur(16px);
		-webkit-backdrop-filter: blur(16px);
		border-bottom: 1px solid color-mix(in srgb, var(--line) 70%, transparent);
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
		border-radius: 2px;
		background: var(--accent);
	}
	.mark i:nth-child(1),
	.mark i:nth-child(5) {
		height: 4px;
		opacity: 0.4;
	}
	.mark i:nth-child(2),
	.mark i:nth-child(4) {
		height: 10px;
		opacity: 0.65;
	}
	.mark i:nth-child(3) {
		height: 18px;
	}
	.nav nav {
		display: flex;
		gap: 26px;
		font-size: 14.5px;
	}
	.nav nav a {
		color: var(--muted);
		text-decoration: none;
		transition: color 0.18s var(--ease);
	}
	.nav nav a:hover {
		color: var(--ink);
	}
	.nav nav {
		margin-left: auto;
	}
	.tools {
		display: flex;
		align-items: center;
		gap: 6px;
	}
	.tool {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 38px;
		min-height: 38px;
		height: 38px;
		padding: 0 8px;
		border: 1px solid transparent;
		border-radius: 999px;
		background: transparent;
		color: var(--muted);
		font-size: 13px;
		font-weight: 600;
		letter-spacing: 0.02em;
		text-decoration: none;
		cursor: pointer;
		transition:
			color 0.18s var(--ease),
			background 0.18s var(--ease);
	}
	.tool:hover {
		color: var(--ink);
		background: var(--surface-2);
	}
	@media (max-width: 900px) {
		.nav nav {
			display: none;
		}
		.tools {
			margin-left: auto;
		}
	}

	/* Hero */
	.hero {
		position: relative;
		min-height: min(100svh, 1100px);
		display: flex;
		color: var(--ink);
	}
	.lede {
		max-width: 100%;
	}
	.lede h1 {
		font-size: clamp(40px, 5.6vw, 80px);
	}
	/* One line wherever there is room for it, in German too: a second line costs the strips above their height. */
	@media (min-width: 720px) {
		.lede h1 {
			white-space: nowrap;
		}
	}
	.eyebrow {
		margin-bottom: 18px;
		color: var(--accent);
		font-size: 14px;
		font-weight: 500;
	}
	.sub {
		margin: 26px auto 0;
		max-width: 640px;
		font-size: clamp(17px, 1.6vw, 21px);
		line-height: 1.5;
		color: color-mix(in srgb, var(--ink) 82%, var(--muted));
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 10px;
		margin-top: 30px;
	}

	/* Sections */
	.block {
		width: var(--page);
		margin: 0 auto;
		padding: clamp(72px, 11vw, 150px) 0 0;
	}
	.head {
		max-width: 760px;
	}
	.intro {
		margin-top: 22px;
		max-width: 640px;
		color: var(--muted);
		font-size: 18px;
	}
	.card {
		background: var(--surface);
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		padding: 26px;
	}
	.body {
		color: var(--muted);
		font-size: 16px;
	}
	ul,
	ol {
		list-style: none;
		margin: 0;
		padding: 0;
	}

	.steps {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 16px;
		margin-top: 52px;
	}
	.steps .card {
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.step {
		display: flex;
		align-items: baseline;
		gap: 10px;
		font-size: 26px;
		font-weight: 600;
		letter-spacing: -0.03em;
		color: var(--accent);
	}
	.step .mono {
		font-size: 12px;
		font-weight: 400;
		letter-spacing: 0;
		color: var(--muted);
	}
	.steps ul {
		margin-top: auto;
		padding-top: 16px;
		border-top: 1px solid var(--line);
		display: grid;
		gap: 6px;
		font-size: 14.5px;
	}
	.steps ul li::before {
		content: '';
		display: inline-block;
		width: 6px;
		height: 6px;
		margin-right: 10px;
		border-radius: 50%;
		background: var(--accent);
		vertical-align: 2px;
	}

	.arc {
		margin: 52px 0 0;
		padding: 30px 26px 24px;
	}
	figcaption {
		margin-top: 18px;
		max-width: 640px;
		color: var(--muted);
		font-size: 14.5px;
	}

	.figures {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 16px;
		margin-top: 52px;
	}
	.figures .card {
		display: flex;
		flex-direction: column;
		gap: 14px;
	}
	.figure {
		font-size: clamp(44px, 5vw, 68px);
		font-weight: 600;
		letter-spacing: -0.045em;
		line-height: 1;
		font-variant-numeric: tabular-nums;
	}
	.figure span {
		display: block;
		margin-top: 10px;
		font-size: 15px;
		font-weight: 500;
		letter-spacing: 0;
		color: var(--accent);
	}
	.where {
		margin-top: auto;
		padding-top: 6px;
		font-size: 12px;
		color: var(--muted);
	}

	.split {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
		gap: clamp(32px, 6vw, 88px);
		align-items: start;
	}
	.side {
		display: grid;
		gap: 16px;
		min-width: 0;
	}
	.term {
		margin: 0;
		padding: 22px 24px;
		overflow-x: auto;
		font-size: 13px;
		line-height: 1.7;
	}
	.term code {
		font-size: inherit;
	}
	.term .c {
		color: var(--muted);
	}
	.places {
		display: grid;
		border-top: 1px solid var(--line);
	}
	.places li {
		display: grid;
		grid-template-columns: 92px 1fr;
		gap: 12px;
		padding: 14px 0;
		border-bottom: 1px solid var(--line);
		font-size: 15.5px;
	}
	.places span {
		color: var(--muted);
	}

	.sources {
		display: grid;
		border-bottom: 1px solid var(--line);
	}
	.sources li {
		display: grid;
		gap: 8px;
		padding: 22px 0;
		border-top: 1px solid var(--line);
	}
	.sources h3 {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 12px;
	}
	.note {
		padding: 2px 10px;
		border: 1px solid var(--line-2);
		border-radius: 999px;
		color: var(--muted);
		font-size: 12px;
		font-weight: 400;
		letter-spacing: 0;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 0 40px;
		margin-top: 44px;
	}
	.grid li {
		padding: 24px 0;
		border-top: 1px solid var(--line);
		display: grid;
		gap: 8px;
		align-content: start;
	}

	.cases {
		display: grid;
		grid-template-columns: repeat(2, minmax(0, 1fr));
		gap: 16px;
		margin-top: 44px;
	}
	.cases-head {
		grid-column: 1 / -1;
		display: grid;
		gap: 8px;
		max-width: 640px;
		margin-bottom: 8px;
	}

	.prose {
		gap: 18px;
		color: var(--muted);
		padding-top: 6px;
	}

	.state {
		display: grid;
		grid-template-columns: minmax(0, 1.25fr) minmax(0, 1fr);
		gap: clamp(28px, 5vw, 72px);
		padding: clamp(28px, 5vw, 60px);
		background:
			radial-gradient(90% 120% at 100% 0%, color-mix(in srgb, var(--accent) 9%, transparent), transparent 60%),
			var(--surface);
	}
	.principles {
		align-self: end;
		display: grid;
	}
	.principles li {
		padding: 13px 0;
		border-top: 1px solid var(--line-2);
		font-size: 15.5px;
	}

	footer {
		width: var(--page);
		margin: clamp(72px, 10vw, 130px) auto 0;
		padding: 28px 0 44px;
		border-top: 1px solid var(--line);
		display: grid;
		gap: 10px;
		font-size: 14px;
	}
	footer p:first-child {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px 18px;
	}
	.dim {
		color: var(--muted);
	}

	.room {
		display: grid;
		gap: 28px;
		margin-top: 72px;
	}
	.room .grid {
		margin-top: 0;
	}

	@media (max-width: 980px) {
		.steps,
		.figures {
			grid-template-columns: repeat(2, 1fr);
		}
		.split,
		.state {
			grid-template-columns: 1fr;
		}
		.grid {
			grid-template-columns: repeat(2, 1fr);
		}
	}
	/* On a phone the groups of cards become rows to swipe through, edge to edge, so the page is not one long column. */
	@media (max-width: 620px) {
		.steps,
		.figures,
		.grid {
			display: flex;
			gap: 12px;
			margin-inline: -24px;
			padding-inline: 24px;
			overflow-x: auto;
			scroll-snap-type: x mandatory;
			scroll-padding-inline: 24px;
			overscroll-behavior-x: contain;
			scrollbar-width: none;
			-webkit-overflow-scrolling: touch;
		}
		.steps::-webkit-scrollbar,
		.figures::-webkit-scrollbar,
		.grid::-webkit-scrollbar {
			display: none;
		}
		.steps > *,
		.figures > *,
		.grid > * {
			flex: 0 0 82%;
			scroll-snap-align: start;
		}
		.figures > * {
			flex-basis: 68%;
		}
		.grid > * {
			flex-basis: 74%;
		}
		.card {
			padding: 22px;
		}
		.room {
			margin-top: 48px;
		}
	}
</style>
