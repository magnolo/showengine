<script lang="ts">
	import NightArc from '#lib/NightArc.svelte';
	import Stage from '#lib/Stage.svelte';
	import { site } from '#lib/site.ts';

	const steps = [
		{
			n: '01',
			verb: 'Hears',
			title: 'The master output, nothing else',
			body: 'One audio input. From it the engine follows onsets, tempo, the phase of the beat and the energy, and it estimates what is harder to know: breaks, builds, drops and where the phrase is.',
			list: ['Kick and bass hits', 'Tempo and beat phase', 'Breaks, builds, drops', 'Position in the phrase']
		},
		{
			n: '02',
			verb: 'Decides',
			title: 'A director with a memory',
			body: 'A director chooses from a catalogue of 62 looks and effects by energy, by tempo, by the plan for the night and by what it has already shown. Every decision is logged with its reason.',
			list: ['Cooldowns and dwell times', 'Variations and transitions', 'A plan for the night', 'A seed: the same night twice']
		},
		{
			n: '03',
			verb: 'Shows',
			title: 'Pixels, sixty times a second',
			body: 'Looks are rendered in linear light on the real geometry of the room and sent over DDP to stock WLED controllers. Beats are announced early by the measured latency, so light lands on the kick.',
			list: ['OKLab palettes', 'Strobe and brightness limits', 'Estimated current per output', 'Temporal dither']
		}
	];

	const measured = [
		{ figure: '62', unit: 'looks', text: 'Looks and effects in the catalogue, each checked for whether it answers the music.', where: 'counted in the catalogue' },
		{ figure: '164×', unit: 'real time', text: 'A track of 7:10 analysed offline in 2.6 seconds. A six-hour night simulates in minutes.', where: 'measured on a laptop' },
		{ figure: '60', unit: 'fps', text: 'Held on a ROCK 4C+ single-board computer with 1,140 LEDs and the director running, over five minutes.', where: 'measured on the board' },
		{ figure: '38', unit: 'µs', text: 'For one 2,048-point FFT, with two bytes allocated: 0.4 % of a core at a hundred hops a second.', where: 'measured on a laptop' }
	];

	const places = [
		{ name: 'Show', text: 'Status, blackout, the next look, brightness, house lights, strobes, and where the night is. A phone opens here.' },
		{ name: 'Design', text: 'The room, the looks, their layers and the palette, on a virtual installation that shows what the LEDs will.' },
		{ name: 'Analyse', text: 'Judge a look, compare two, and see what the engine hears while it hears it.' },
		{ name: 'Setup', text: 'The input, the controllers found on the network, Wi-Fi, and the box itself.' }
	];

	const hardware = [
		{ name: 'Controllers', text: 'Stock WLED, unmodified. Found on the network by mDNS, driven over DDP, watched for health.' },
		{ name: 'LEDs', text: 'Whatever addressable strip the controllers drive, placed in the room as lines, with named fields the looks use.' },
		{ name: 'Computer', text: 'A small Linux box or a laptop with Node 22. A class-compliant USB audio interface takes the master output.' },
		{ name: 'Tempo, if you have it', text: 'Ableton Link or the master deck of a Pro DJ Link network. The engine follows and never leads; its own ears stay on.' },
		{ name: 'Maps in', text: 'A WLED ledmap, a Pixelblaze map or an xLights model becomes an installation file.' },
		{ name: 'Shows out', text: 'A simulated night exports as FSEQ v2 for xLights and Falcon Player. A desk or tablet can talk OSC and run a cue list.' }
	];

	const principles = [
		'Every estimate carries a confidence.',
		'Nothing claims a capability it does not have.',
		'A failing input is a status, never a crash.',
		'The same input gives the same show, byte for byte.',
		'No allocation in the frame path.'
	];
</script>

<header class="nav">
	<a class="brand" href="/" aria-label="{site.name}, to the top">
		<span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>
		{site.name}
	</a>
	<nav aria-label="Sections">
		<a href="#how">How it works</a>
		<a href="#night">The night</a>
		<a href="#measured">Measured</a>
		<a href="#hardware">Hardware</a>
		<a href="#state">State</a>
		{#if site.repoUrl}<a href={site.repoUrl} rel="noreferrer">Source</a>{/if}
	</nav>
</header>

<main>
	<section class="hero">
		<Stage>
			<div class="lede">
				<p class="eyebrow">Autonomous LED show engine</p>
				<h1>A light show that listens.</h1>
				<p class="sub">
					{site.name} listens to the DJ’s master output and runs a coherent light show for a whole night, on
					addressable LEDs behind stock WLED controllers. Without an operator.
				</p>
				<div class="cta">
					<a class="button primary" href="#how">How it works</a>
					<a class="button" href="#state">Where it stands</a>
				</div>
			</div>
		</Stage>
	</section>

	<section id="how" class="block">
		<div class="head">
			<p class="eyebrow">How it works</p>
			<h2>It hears, it decides, it shows.</h2>
			<p class="intro">
				Most audio-reactive lighting turns loudness into brightness. That is exciting for a minute and tiring for a
				night. {site.name} keeps the three jobs apart, so that what it shows is a decision and not a reflex.
			</p>
		</div>
		<ol class="steps">
			{#each steps as s (s.n)}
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
			<p class="eyebrow">The night</p>
			<h2>A whole night, not a loop.</h2>
			<p class="intro">
				A room at eleven is not the room at three. The director follows a plan for the night: how intense the light
				may be, which palettes belong to which hour, and when strobes are allowed at all. Inside that, the music
				decides.
			</p>
		</div>
		<figure class="card arc">
			<NightArc />
			<figcaption>
				The example arc that ships with the engine, as intensity over the hours since the doors opened. An arc is a
				small JSON file; a show can start anywhere in it.
			</figcaption>
		</figure>
	</section>

	<section id="measured" class="block">
		<div class="head">
			<p class="eyebrow">Measured</p>
			<h2>Numbers that were measured, and where.</h2>
			<p class="intro">
				The engine is strict about the difference between what it knows and what it guesses. So is this page: each
				figure below comes from a run, and says on what.
			</p>
		</div>
		<ul class="figures">
			{#each measured as m (m.unit)}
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
			<p class="eyebrow">Before the first strip hangs</p>
			<h2>Simulate the night. Then replay it.</h2>
			<p class="intro">
				The simulation is deterministic and faster than real time, so a recorded set can be run through the director
				offline: every decision with its reason, the night’s metrics, and a verdict. The same run plays back in the
				browser with sound, on a timeline to click through.
			</p>
			<p class="intro">
				The page that runs the show has four places, and a phone opens on the first.
			</p>
		</div>
		<div class="side">
			<pre class="card term" aria-label="Example commands"><code><span class="c"># play a file onto the virtual installation</span>
pnpm engine play set.mp3

<span class="c"># what would the director do? offline, with reasons</span>
pnpm engine simulate set.mp3 --arc-at 180 --run night.jsonl

<span class="c"># the product: a live input, all night</span>
pnpm engine live --config show.json</code></pre>
			<ul class="places">
				{#each places as p (p.name)}
					<li><strong>{p.name}</strong><span>{p.text}</span></li>
				{/each}
			</ul>
		</div>
	</section>

	<section id="hardware" class="block">
		<div class="head">
			<p class="eyebrow">Hardware</p>
			<h2>Built for the gear that is already there.</h2>
			<p class="intro">
				No custom firmware and no special fixtures. If WLED drives it, {site.name} can light it.
			</p>
		</div>
		<ul class="grid">
			{#each hardware as h (h.name)}
				<li>
					<h3>{h.name}</h3>
					<p class="body">{h.text}</p>
				</li>
			{/each}
		</ul>
	</section>

	<section id="open" class="block split">
		<div class="head">
			<p class="eyebrow">Licence</p>
			<h2>An engine you can read, and write for.</h2>
		</div>
		<div class="side prose">
			<p>
				The engine is licensed under MPL-2.0. The three packages that form its contract are MIT: the musical state
				every layer reads, the SDK an effect is written against, and the protocol between the engine and any UI.
			</p>
			<p>
				An effect declares its descriptor and its parameters, is handed the music and the points of the room, and is
				checked by the same conformance run as the built-in ones: valid schema, clamped parameters, two runs equal, a
				budget per frame, a flat heap.
			</p>
			{#if site.repoUrl}
				<p><a class="button" href={site.repoUrl} rel="noreferrer">Read the source</a></p>
			{/if}
		</div>
	</section>

	<section id="state" class="block">
		<div class="state card">
			<div>
				<p class="eyebrow">State</p>
				<h2>Built. Not yet proven by a night.</h2>
				<p class="intro">
					Every phase of the roadmap is built: analysis, the catalogue, the director, the output, the simulator,
					reliability, and the operator page. What is open is contact with the real world: real rooms, real
					people, and a whole night from doors to lights up.
				</p>
			</div>
			<ul class="principles">
				{#each principles as p (p)}<li>{p}</li>{/each}
			</ul>
		</div>
	</section>
</main>

<footer>
	<p>
		<span class="brand"><span class="mark" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span>{site.name}</span>
		<span class="dim">An autonomous audio-reactive LED show engine.</span>
	</p>
	<p class="dim">
		{#if site.contactEmail}<a href="mailto:{site.contactEmail}">{site.contactEmail}</a> · {/if}
		{#if site.repoUrl}<a href={site.repoUrl} rel="noreferrer">Source</a> · {/if}
		WLED, Ableton Link, Pro DJ Link, xLights and Pixelblaze belong to their owners; {site.name} is not affiliated
		with them.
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
	@media (max-width: 760px) {
		.nav nav {
			display: none;
		}
	}

	/* Hero */
	.hero {
		position: relative;
		min-height: min(100svh, 1100px);
		display: flex;
	}
	.lede {
		max-width: 780px;
	}
	.eyebrow {
		margin-bottom: 18px;
		color: var(--accent);
		font-size: 14px;
		font-weight: 500;
	}
	.sub {
		margin-top: 26px;
		max-width: 600px;
		font-size: clamp(17px, 1.6vw, 21px);
		line-height: 1.5;
		color: color-mix(in srgb, var(--ink) 82%, var(--muted));
	}
	.cta {
		display: flex;
		flex-wrap: wrap;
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
	@media (max-width: 620px) {
		.steps,
		.figures,
		.grid {
			grid-template-columns: 1fr;
		}
		.card {
			padding: 22px;
		}
	}
</style>
