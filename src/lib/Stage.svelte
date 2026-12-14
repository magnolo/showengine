<script lang="ts">
	// The hero: six LED strips on a ceiling, seen from the floor, lit by the sketch in ./sim.
	import { onMount, type Snippet } from 'svelte';
	import { BAR_S, BPM, type Section } from './sim/track';
	import { STRIPS, lookAt, renderFrame } from './sim/looks';
	import type { TrackAudio } from './sim/audio';

	let { children }: { children: Snippet } = $props();

	const N = 150; // pixels drawn per strip
	const frame = new Float32Array(STRIPS * N * 3);

	let crisp: HTMLCanvasElement;
	let glow: HTMLCanvasElement;
	let host: HTMLElement;

	let beat = $state(0);
	let section = $state<Section>('groove');
	let energy = $state(0.6);
	let lookId = $state('pulse');
	let reason = $state('');
	let sound = $state(false);
	let still = $state(false);

	let audio: TrackAudio | undefined;
	// The track's time is the page clock plus this, unless the audio clock leads.
	let offset = 4 * BAR_S - performance.now() / 1000;
	const trackTime = () => (audio && sound ? audio.time() : performance.now() / 1000 + offset);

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
		const { TrackAudio } = await import('./sim/audio');
		const next = new TrackAudio();
		await next.start(trackTime());
		audio = next;
		sound = true;
	}

	onMount(() => {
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
			horizon = h * (w < 700 ? 0.5 : 0.6);
			const up = 1.2; // metres from the eye to the ceiling
			for (let s = 0; s < STRIPS; s++) {
				const x = (s - (STRIPS - 1) / 2) * 0.7;
				for (let i = 0; i < N; i++) {
					const z = 0.8 + (5 * i) / (N - 1);
					const k = s * N + i;
					px[k] = w / 2 + (f * x) / z;
					py[k] = horizon - (f * up) / z;
					pr[k] = Math.max(1, (f * 0.0105) / z);
				}
			}
		}

		const to8 = (v: number) => Math.round(255 * Math.pow(Math.min(1, Math.max(0, v)), 1 / 2.2));

		function draw() {
			const t = still ? heldAt * BAR_S : trackTime();
			const m = renderFrame(frame, N, t);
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
			if (info.id !== lookId || reason === '') {
				lookId = info.id;
				reason = info.reason;
			}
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
		const io = new IntersectionObserver(([entry]) => {
			visible = entry.isIntersecting;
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

<div class="wrap">
<div class="stage" bind:this={host}>
	<canvas class="glow" bind:this={glow} aria-hidden="true"></canvas>
	<canvas class="crisp" bind:this={crisp} aria-hidden="true"></canvas>
	<div class="scrim" aria-hidden="true"></div>
</div>

<div class="content">
	{@render children()}
	<aside class="hud" aria-label="What the sketch above is doing">
		<div class="row">
			<span class="key">hears</span>
			<span class="mono">{BPM.toFixed(1)} BPM</span>
			<span class="beats" aria-hidden="true">
				{#each [0, 1, 2, 3] as i (i)}<i class:on={!still && i === beat}></i>{/each}
			</span>
			<span class="tag" data-section={section}>{section}</span>
			<span class="meter" aria-hidden="true"><i style:width="{energy * 100}%"></i></span>
		</div>
		<div class="row">
			<span class="key">decides</span>
			<span class="mono look">{lookId}</span>
			<span class="reason">{reason}</span>
		</div>
		<div class="row foot">
			{#if !still}
				<button type="button" class:on={sound} aria-pressed={sound} onclick={toggleSound}>
					{sound ? 'Sound off' : 'Hear it'}
				</button>
			{/if}
			<span class="note">A sketch in your browser: a synthetic loop and six looks written for this page, not the engine.</span>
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
		align-items: flex-end;
		justify-content: space-between;
		gap: 32px 48px;
	}
	@media (max-width: 1080px) {
		.content {
			flex-direction: column;
			align-items: flex-start;
			justify-content: flex-end;
		}
	}
	.stage {
		position: absolute;
		inset: 0;
		overflow: hidden;
		background: radial-gradient(120% 70% at 50% 60%, #101013 0%, var(--bg) 70%);
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
	.glow {
		filter: blur(26px) brightness(2.6) saturate(1.5);
	}
	.crisp {
		mix-blend-mode: screen;
	}
	.scrim {
		position: absolute;
		inset: 0;
		background: linear-gradient(to bottom, transparent 45%, color-mix(in srgb, var(--bg) 78%, transparent) 78%, var(--bg) 100%);
	}

	.hud {
		position: relative;
		display: grid;
		gap: 8px;
		flex: none;
		width: min(100%, 440px);
		padding: 14px 16px;
		border: 1px solid var(--line);
		border-radius: var(--r-card);
		background: color-mix(in srgb, var(--surface) 78%, transparent);
		backdrop-filter: blur(14px);
		-webkit-backdrop-filter: blur(14px);
		font-size: 13px;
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
		width: 56px;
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
		background: var(--surface-3);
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
		background: var(--surface-3);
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
		padding-top: 10px;
		border-top: 1px solid var(--line);
		align-items: flex-start;
	}
	.foot button {
		flex: none;
	}
	.note {
		color: var(--muted);
		font-size: 12px;
		line-height: 1.45;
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
