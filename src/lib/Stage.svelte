<script lang="ts">
	// The hero: six LED strips on a ceiling, seen from the floor, lit by the sketch in ./sim.
	import { onMount, type Snippet } from 'svelte';
	import { BAR_S, BPM, type Music, type Section } from './sim/track';
	import { STRIPS, lookAt, renderFrame } from './sim/looks';
	import type { TrackAudio } from './sim/audio';
	import { trackClock } from './sim/clock';

	import type { Content } from './content/en.ts';

	let { children, t }: { children: Snippet; t: Content['stage'] } = $props();

	const N = 150; // pixels drawn per strip
	const frame = new Float32Array(STRIPS * N * 3);

	let crisp: HTMLCanvasElement;
	let glow: HTMLCanvasElement;
	let host: HTMLElement;
	let wrap: HTMLElement;
	let content: HTMLElement;
	let hud: HTMLElement;
	let spec: HTMLCanvasElement;

	let beat = $state(0);
	let section = $state<Section>('groove');
	let energy = $state(0.6);
	let lookId = $state('pulse');
	let sound = $state(false);
	let still = $state(false);

	let audio: TrackAudio | undefined;
	let TrackAudioClass: typeof TrackAudio | undefined;
	// The track's time is the page clock plus this, unless the audio clock leads.
	let offset = 4 * BAR_S - performance.now() / 1000;
	const trackTime = () => (audio && sound ? audio.time() : performance.now() / 1000 + offset);
	trackClock.set(trackTime);

	async function toggleSound() {
		if (sound && audio) {
			const t = audio.time();
			sound = false;
			offset = t - performance.now() / 1000;
			const old = audio;
			audio = undefined;
			await old.stop();
			await old.close();
			return;
		}
		// iOS Safari lets a page make sound only from inside the tap itself. So the code is fetched beforehand (see
		// onMount) and the audio is made and started here without waiting for anything first.
		const Loaded = TrackAudioClass ?? (await import('./sim/audio')).TrackAudio;
		const next = new Loaded();
		const started = next.start(trackTime());
		audio = next;
		sound = true;
		await started;
	}

	onMount(() => {
		void import('./sim/audio').then((m) => (TrackAudioClass = m.TrackAudio));
		const ctx = crisp.getContext('2d')!;
		const gctx = glow.getContext('2d')!;
		// ?at=<bars> holds the sketch at one moment of the loop, for a screenshot or a social card.
		const at = Number.parseFloat(new URLSearchParams(location.search).get('at') ?? '');
		const heldAt = Number.isFinite(at) ? at : 21.3;
		still = Number.isFinite(at) || matchMedia('(prefers-reduced-motion: reduce)').matches;
		let w = 0;
		let h = 0;
		let dpr = 1;
		let raf = 0;
		let visible = true;

		// Where each pixel sits on the screen: a pinhole view from under the strips, looking along them.
		const px = new Float32Array(STRIPS * N);
		const py = new Float32Array(STRIPS * N);
		const pr = new Float32Array(STRIPS * N);
		let horizon = 0;

		function layout() {
			const r = host.getBoundingClientRect();
			dpr = Math.min(devicePixelRatio || 1, 2);
			w = Math.max(1, Math.round(r.width));
			h = Math.max(1, Math.round(r.height));
			crisp.width = Math.round(w * dpr);
			crisp.height = Math.round(h * dpr);
			glow.width = Math.round(w / 3);
			glow.height = Math.round(h / 3);
			const f = Math.max(0.48 * w, 0.6 * h);
			const up = 1.2; // metres from the eye to the ceiling
			// On a narrow screen the fan of strips is pulled in, so that all six are in the picture and not two.
			const fx = Math.min(f, 0.62 * w);
			const thick = w < 720 ? 1.5 : 1;
			// The strips run to the middle and end just above the read-out, wherever the text below has put it.
			const cx = w / 2;
			// The strips run on behind the glass of the panel and meet there.
			const endY = Math.max(150, content.offsetTop + hud.offsetTop + hud.offsetHeight * 0.45);
			horizon = endY + (f * up) / 5.8;
			for (let s = 0; s < STRIPS; s++) {
				const x = (s - (STRIPS - 1) / 2) * 0.7;
				for (let i = 0; i < N; i++) {
					const z = 0.8 + (5 * i) / (N - 1);
					const k = s * N + i;
					px[k] = cx + (fx * x) / z;
					py[k] = horizon - (f * up) / z;
					pr[k] = Math.max(1, (f * 0.0105 * thick) / z);
				}
			}
		}

		const to8 = (v: number) => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2));

		// What the strips throw on the panel's edge: their colour, weighted by how bright each pixel is, eased.
		const edge = [0.9, 0.93, 0.5, 0];
		let edgeSet = false;
		function reflect() {
			let r = 0, g = 0, b = 0, sum = 0;
			for (let k = 0; k < STRIPS * N; k++) {
				const o = k * 3;
				const v = Math.max(frame[o], frame[o + 1], frame[o + 2]);
				r += frame[o] * v;
				g += frame[o + 1] * v;
				b += frame[o + 2] * v;
				sum += v;
			}
			const top = Math.max(r, g, b, 1e-6);
			// How much light there is: the mean of the pixels, lifted so that a sparse look still shows.
			const level = Math.min(1, Math.sqrt(sum / (STRIPS * N)) * 1.6);
			const next = [r / top, g / top, b / top, level];
			const ease = edgeSet && !still ? 0.18 : 1;
			for (let i = 0; i < 4; i++) edge[i] += (next[i] - edge[i]) * (i < 3 && sum < 1e-3 ? 0 : ease);
			edgeSet = true;
			hud.style.setProperty('--led', `rgb(${to8(edge[0])},${to8(edge[1])},${to8(edge[2])})`);
			hud.style.setProperty('--led-k', `${Math.round(25 + 65 * edge[3])}%`);
		}

		// The sound as the sketch has it: no audio is analysed here, the bars are drawn from the same kick, snare,
		// hat and energy of the synthetic track that the looks read. Lows on the left, highs on the right.
		const BARS_N = 56;
		const bars = new Float32Array(BARS_N);
		const sctx = spec.getContext('2d')!;
		const bell = (x: number, at: number, wide: number) => Math.exp(-(((x - at) / wide) ** 2));
		function spectrum(m: Music, t: number) {
			const sw = spec.clientWidth;
			const sh = spec.clientHeight;
			if (!sw || !sh) return;
			if (spec.width !== Math.round(sw * dpr) || spec.height !== Math.round(sh * dpr)) {
				spec.width = Math.round(sw * dpr);
				spec.height = Math.round(sh * dpr);
			}
			sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			sctx.clearRect(0, 0, sw, sh);
			const drums = m.section === 'groove' || m.section === 'peak';
			const step = sw / BARS_N;
			const mid = sh / 2;
			for (let i = 0; i < BARS_N; i++) {
				const x = i / (BARS_N - 1);
				const low = bell(x, 0.04, 0.13) * (0.95 * m.kick + (drums ? 0.3 * m.energy : 0.12));
				const body = bell(x, 0.42, 0.17) * (0.8 * m.snare + 0.5 * m.energy);
				const air = bell(x, 0.82, 0.17) * (0.75 * m.hat + 0.22 * m.energy + (m.section === 'build' ? 0.5 * m.sectionPhase : 0));
				const floor = 0.1 + 0.2 * m.energy * (1 - 0.5 * x);
				const wobble = 0.72 + 0.28 * Math.sin(t * 9.1 + i * 1.7) * Math.sin(t * 4.3 + i * 0.63);
				const target = Math.min(1, (low + body + air + floor) * wobble);
				// Up at once, down slowly, as a meter does.
				bars[i] = still ? target : Math.max(target, bars[i] * 0.86);
				const half = Math.max(1, bars[i] * (mid - 1));
				sctx.fillStyle = `rgb(${to8(edge[0])},${to8(edge[1])},${to8(edge[2])})`;
				sctx.globalAlpha = 0.35 + 0.65 * bars[i];
				sctx.fillRect(i * step + step * 0.2, mid - half, step * 0.6, half * 2);
			}
			sctx.globalAlpha = 1;
		}

		function draw() {
			const t = still ? heldAt * BAR_S : trackTime();
			const m = renderFrame(frame, N, t);
			reflect();
			spectrum(m, t);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			for (let k = 0; k < STRIPS * N; k++) {
				const y = py[k];
				const r = pr[k];
				if (y < -r || px[k] < -r || px[k] > w + r) continue;
				const o = k * 3;
				// An unlit pixel is still a part on a strip: it never goes fully black.
				ctx.fillStyle = `rgb(${to8(frame[o] + 0.012)},${to8(frame[o + 1] + 0.012)},${to8(frame[o + 2] + 0.014)})`;
				ctx.beginPath();
				ctx.arc(px[k], y, r, 0, 6.2832);
				ctx.fill();
			}
			// The bloom and the floor: the same picture, small, blurred by CSS; once upright, once mirrored at the horizon.
			const gw = glow.width;
			const gh = glow.height;
			gctx.globalCompositeOperation = 'source-over';
			gctx.globalAlpha = 1;
			gctx.clearRect(0, 0, gw, gh);
			gctx.drawImage(crisp, 0, 0, gw, gh);
			gctx.globalAlpha = 0.45;
			gctx.save();
			gctx.translate(0, (2 * horizon * gh) / h);
			gctx.scale(1, -1);
			gctx.drawImage(crisp, 0, 0, gw, gh);
			gctx.restore();

			if (m.beatInBar !== beat) beat = m.beatInBar;
			if (m.section !== section) section = m.section;
			const e = Math.round(m.energy * 25) / 25;
			if (e !== energy) energy = e;
			const info = lookAt(m);
			if (info.id !== lookId) lookId = info.id;
		}

		function loop() {
			draw();
			raf = visible && !still ? requestAnimationFrame(loop) : 0;
		}

		const ro = new ResizeObserver(() => {
			layout();
			if (!raf) draw();
		});
		ro.observe(host);
		// Several changes can arrive at once; only the last one says how things are now.
		const io = new IntersectionObserver((entries) => {
			visible = entries[entries.length - 1].isIntersecting;
			if (visible && !raf && !still) raf = requestAnimationFrame(loop);
		});
		io.observe(host);
		layout();
		loop();

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			void audio?.close();
		};
	});
</script>

<div class="wrap" bind:this={wrap}>
<div class="stage" bind:this={host}>
	<canvas class="glow" bind:this={glow} aria-hidden="true"></canvas>
	<canvas class="crisp" bind:this={crisp} aria-hidden="true"></canvas>
</div>

<div class="content" bind:this={content}>
	{@render children()}
	<aside class="hud" aria-label={t.aria} bind:this={hud}>
		<div class="row">
			<span class="key">{t.hears}</span>
			<span class="mono">{BPM.toFixed(1)} BPM</span>
			<span class="beats" aria-hidden="true">
				{#each [0, 1, 2, 3] as i (i)}<i class:on={!still && i === beat}></i>{/each}
			</span>
			<span class="tag" data-section={section}>{section}</span>
			<span class="meter" aria-hidden="true"><i style:width="{energy * 100}%"></i></span>
		</div>
		<div class="row">
			<span class="key">{t.decides}</span>
			<span class="mono look">{lookId}</span>
			<span class="reason">{t.reasons[lookId]}</span>
		</div>
		<canvas class="spec" bind:this={spec} aria-hidden="true"></canvas>
		<div class="row foot">
			{#if !still}
				<button type="button" class="sound" class:on={sound} aria-pressed={sound} onclick={toggleSound}>
					<svg viewBox="0 0 24 24" aria-hidden="true">
						<path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" />
						{#if sound}
							<path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 6.8a7.4 7.4 0 0 1 0 10.4" />
						{:else}
							<path d="m16 9.5 5 5m0-5-5 5" />
						{/if}
					</svg>
					{sound ? t.soundOff : t.soundOn}
				</button>
			{/if}
			<span class="note">{t.note}</span>
		</div>
	</aside>
</div>
</div>

<style>
	.wrap {
		position: relative;
		flex: 1;
		display: flex;
		min-width: 0;
	}
	.content {
		position: relative;
		width: var(--page);
		margin: 0 auto;
		padding: 120px 0 clamp(28px, 5vh, 56px);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		gap: 28px;
		text-align: center;
	}
	.stage {
		position: absolute;
		inset: 0;
		overflow: hidden;
		/* The picture fades out towards the text and the next section; nothing opaque covers the page's background. */
		mask-image: linear-gradient(to bottom, #000 40%, rgb(0 0 0 / 0.3) 78%, transparent 100%);
		-webkit-mask-image: linear-gradient(to bottom, #000 40%, rgb(0 0 0 / 0.3) 78%, transparent 100%);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.spec {
		position: static;
		inset: auto;
		width: 100%;
		height: 40px;
		margin-top: 2px;
	}
	.glow {
		filter: blur(26px) brightness(2.6) saturate(1.5);
	}
	.crisp {
		mix-blend-mode: screen;
	}
	.sound {
		flex: none;
		gap: 8px;
		padding: 10px 20px 10px 16px;
		border-color: color-mix(in srgb, var(--accent) 60%, transparent);
		background: transparent;
		color: var(--accent);
		font-weight: 600;
	}
	.sound:hover {
		background: color-mix(in srgb, var(--accent) 14%, transparent);
	}
	.sound.on {
		background: var(--accent);
		border-color: var(--accent);
		color: var(--accent-ink);
	}
	.sound svg {
		width: 18px;
		height: 18px;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.8;
		stroke-linecap: round;
		stroke-linejoin: round;
	}

	/* A pane of glass in front of the strips: what is behind it shows through, blurred. */
	.hud {
		position: relative;
		order: -1;
		display: grid;
		gap: 10px;
		flex: none;
		width: min(100%, 480px);
		padding: 18px 20px;
		/* The edge takes the colour of the strips; the script sets --led and --led-k every frame. */
		border: 1px solid color-mix(in srgb, var(--led, var(--accent)) var(--led-k, 25%), rgb(255 255 255 / 0.12));
		border-radius: var(--r-card);
		background:
			linear-gradient(160deg, rgb(255 255 255 / 0.06), rgb(255 255 255 / 0.015) 45%, rgb(255 255 255 / 0.025)),
			color-mix(in srgb, var(--surface) 78%, transparent);
		backdrop-filter: blur(20px) saturate(1.35);
		-webkit-backdrop-filter: blur(20px) saturate(1.35);
		box-shadow:
			0 24px 60px -20px rgb(0 0 0 / 0.78),
			0 0 44px -12px color-mix(in srgb, var(--led, var(--accent)) var(--led-k, 25%), transparent),
			inset 0 1px 0 rgb(255 255 255 / 0.1);
		font-size: 14px;
		text-align: left;
	}
	.row {
		display: flex;
		align-items: center;
		gap: 10px;
		min-height: 22px;
		min-width: 0;
	}
	.key {
		flex: none;
		width: 62px;
		color: var(--muted);
		font-size: 12px;
	}
	.beats {
		display: inline-flex;
		gap: 5px;
	}
	.beats i {
		width: 8px;
		height: 8px;
		border-radius: 50%;
		background: rgb(255 255 255 / 0.2);
	}
	.beats i.on {
		background: var(--accent);
		box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 70%, transparent);
	}
	.tag {
		padding: 2px 9px;
		border-radius: 999px;
		border: 1px solid var(--line-2);
		font-size: 12px;
		min-width: 58px;
		text-align: center;
	}
	.tag[data-section='peak'] {
		color: var(--accent-ink);
		background: var(--accent);
		border-color: var(--accent);
	}
	.tag[data-section='build'] {
		color: var(--warn);
		border-color: color-mix(in srgb, var(--warn) 50%, transparent);
	}
	.tag[data-section='break'] {
		color: #9aa8ff;
		border-color: color-mix(in srgb, #9aa8ff 45%, transparent);
	}
	.meter {
		flex: 1;
		min-width: 40px;
		height: 4px;
		border-radius: 2px;
		background: rgb(255 255 255 / 0.14);
		overflow: hidden;
	}
	.meter i {
		display: block;
		height: 100%;
		background: var(--accent);
		transition: width 0.25s linear;
	}
	.look {
		flex: none;
		color: var(--accent);
	}
	.reason {
		color: var(--ink);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}
	.foot {
		margin-top: 2px;
		padding-top: 14px;
		border-top: 1px solid var(--line);
		flex-direction: column;
		align-items: center;
		gap: 10px;
		text-align: center;
	}
	.note {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.45;
	}
	/* On a phone the text is taller than the screen: leave the strips a third of it before the panel begins. */
	@media (max-width: 720px) {
		.content {
			padding-top: max(120px, 36svh);
		}
	}
	@media (max-width: 520px) {
		.reason {
			white-space: normal;
		}
		.meter {
			display: none;
		}
	}
</style>
