<script lang="ts">
	// The page's background: a field of pixels behind everything. Each kick of the hero's track starts a ring
	// that runs through it; the break breathes, the build sparkles. Dim on purpose: text is read on top of it.
	import { onMount } from 'svelte';
	import { STEP_S, eventsAt, musicAt } from './sim/track';
	import { trackClock } from './sim/clock';

	const PITCH = 26; // px between pixels
	const SPEED = 520; // px per second, how fast a ring grows
	const LIFE = 2.4; // seconds a ring is drawn

	let canvas: HTMLCanvasElement;

	const fract = (x: number) => x - Math.floor(x);
	const hash = (x: number) => fract(Math.sin(x * 12.9898) * 43758.5453);

	const COLOURS: Record<string, readonly [number, number, number]> = {
		groove: [120, 235, 190],
		peakA: [255, 70, 150],
		peakB: [255, 170, 60],
		build: [255, 190, 110],
		break: [130, 110, 255]
	};

	onMount(() => {
		if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
		const ctx = canvas.getContext('2d')!;
		let w = 0;
		let h = 0;
		let dpr = 1;
		let raf = 0;
		let last = 0;

		// The rings alive in this frame, written anew each frame.
		const MAX = 12;
		const rx = new Float32Array(MAX);
		const ry = new Float32Array(MAX);
		const rr = new Float32Array(MAX);
		const ra = new Float32Array(MAX);
		const rc: (readonly [number, number, number])[] = [];

		function resize() {
			dpr = Math.min(devicePixelRatio || 1, 2);
			w = innerWidth;
			h = innerHeight;
			canvas.width = Math.round(w * dpr);
			canvas.height = Math.round(h * dpr);
		}

		function draw(time: number) {
			const m = musicAt(time);
			const now = Math.floor(time / STEP_S);
			let n = 0;
			for (let k = 0; k < 24 && n < MAX; k++) {
				const step = now - k;
				const e = eventsAt(step);
				if (!e.kick && !e.snare) continue;
				const age = time - step * STEP_S;
				if (age > LIFE) break;
				const snare = !e.kick;
				rx[n] = hash(step * 1.7 + 3.1) * w;
				ry[n] = hash(step * 2.3 + 9.7) * h;
				rr[n] = age * SPEED * (snare ? 0.45 : 1);
				ra[n] = Math.exp(-age * (snare ? 3.2 : 1.5)) * (snare ? 0.45 : m.section === 'peak' ? 0.5 : 0.55);
				rc[n] = snare ? COLOURS.build : m.section === 'peak' ? (Math.floor(step / 4) % 2 ? COLOURS.peakA : COLOURS.peakB) : COLOURS.groove;
				n++;
			}
			const calm = m.section === 'break' ? 1 : m.section === 'build' ? 1 - m.sectionPhase : 0;

			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			ctx.clearRect(0, 0, w, h);
			const ox = ((w % PITCH) + PITCH) / 2;
			const oy = ((h % PITCH) + PITCH) / 2;
			for (let y = oy; y < h; y += PITCH) {
				for (let x = ox; x < w; x += PITCH) {
					let r = 0;
					let g = 0;
					let b = 0;
					let a = 0;
					for (let i = 0; i < n; i++) {
						const dx = x - rx[i];
						const dy = y - ry[i];
						const d = Math.sqrt(dx * dx + dy * dy) - rr[i];
						if (d > 110 || d < -110) continue;
						const v = ra[i] * Math.exp(-(d * d) / 1800);
						const c = rc[i];
						r += c[0] * v;
						g += c[1] * v;
						b += c[2] * v;
						a += v;
					}
					if (calm > 0) {
						const v = calm * 0.32 * (0.5 + 0.5 * Math.sin(x * 0.006 + time * 0.5)) * (0.5 + 0.5 * Math.sin(y * 0.008 - time * 0.33));
						r += COLOURS.break[0] * v;
						g += COLOURS.break[1] * v;
						b += COLOURS.break[2] * v;
						a += v;
					}
					if (a < 0.015) continue;
					const alpha = Math.min(0.85, a);
					ctx.fillStyle = `rgba(${Math.min(255, r / a) | 0},${Math.min(255, g / a) | 0},${Math.min(255, b / a) | 0},${alpha.toFixed(3)})`;
					const size = 2 + 2.5 * alpha;
					ctx.fillRect(x - size / 2, y - size / 2, size, size);
				}
			}
		}

		function loop(stamp: number) {
			raf = requestAnimationFrame(loop);
			if (stamp - last < 30) return; // about 30 frames a second is plenty for a backdrop
			last = stamp;
			draw(trackClock.now());
		}

		resize();
		addEventListener('resize', resize);
		raf = requestAnimationFrame(loop);
		return () => {
			cancelAnimationFrame(raf);
			removeEventListener('resize', resize);
		};
	});
</script>

<div class="backdrop" aria-hidden="true">
	<i class="grid"></i>
	<canvas bind:this={canvas}></canvas>
</div>

<style>
	.backdrop {
		position: fixed;
		inset: 0;
		z-index: -1;
		pointer-events: none;
	}
	/* The unlit pixels, on the same pitch as the lit ones. */
	.grid {
		position: absolute;
		inset: 0;
		background-image: radial-gradient(circle, var(--dot) 1px, transparent 1.5px);
		background-size: 26px 26px;
		background-position: center;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
	}
</style>
