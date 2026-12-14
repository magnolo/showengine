// Six looks and a schedule that stands in for the director, for the hero only. Each look is a function of the
// place on a strip and of the music (track.ts); nothing here is taken from the engine's catalogue.

import { BAR_S, BEAT_S, STEP_S, musicAt, type Music } from './track';

export const STRIPS = 6;

export interface LookInfo {
	id: string;
	/** Why the director of the sketch chose it, in the manner of the engine's decision log. */
	reason: string;
}

type Look = (out: Float32Array, s: number, u: number, m: Music, time: number) => void;

const fract = (x: number) => x - Math.floor(x);
const hash = (x: number) => fract(Math.sin(x * 12.9898) * 43758.5453);
const bump = (d: number, width: number) => Math.exp(-(d * d) / (width * width));

function mix(out: Float32Array, a: readonly number[], b: readonly number[], w: number, gain: number): void {
	out[0] = (a[0] + (b[0] - a[0]) * w) * gain;
	out[1] = (a[1] + (b[1] - a[1]) * w) * gain;
	out[2] = (a[2] + (b[2] - a[2]) * w) * gain;
}

const TEAL = [0.0, 0.72, 0.68];
const LIME = [0.8, 0.95, 0.28];
const BLUE = [0.12, 0.3, 1.0];
const PINK = [1.0, 0.22, 0.6];
const DEEP = [0.06, 0.12, 0.85];
const VIOLET = [0.5, 0.18, 0.95];
const AMBER = [1.0, 0.55, 0.08];
const WHITE = [1.0, 0.95, 0.85];
const MAGENTA = [1.0, 0.08, 0.5];
const CYAN = [0.1, 0.8, 1.0];

/** A ripple runs down every strip on each kick. */
const pulse: Look = (out, s, u, m) => {
	const pos = 1.05 - m.beatPhase * 1.25;
	const band = bump(u - pos, 0.1) * (1 - 0.45 * m.beatPhase);
	mix(out, TEAL, LIME, band, 0.07 + 0.85 * band + 0.2 * m.kick);
};

/** Mirrored pairs of strips take the beats in turn, each with a comet. */
const chase: Look = (out, s, u, m) => {
	const pair = [0, 1, 2, 1][m.beatInBar];
	const on = s === pair || s === STRIPS - 1 - pair;
	const d = fract(m.beatPhase * 1.1 - u + 1);
	const comet = on ? Math.exp(-d * 5) * (0.35 + 0.65 * m.kick) : 0;
	mix(out, BLUE, PINK, m.beatInBar === 3 ? 0.85 : comet * 0.35, 0.05 + 0.95 * comet);
};

/** No beat: a slow field in blue and violet. */
const swell: Look = (out, s, u, m, time) => {
	const a = 0.5 + 0.5 * Math.sin(u * 5 + s * 0.9 + time * 0.5);
	const b = 0.5 + 0.5 * Math.sin(u * 2.3 - time * 0.31 + s * 1.7);
	const v = a * b;
	const breath = 0.8 + 0.2 * Math.sin(m.barPhase * Math.PI * 2);
	mix(out, DEEP, VIOLET, v, (0.05 + 0.3 * v) * breath);
};

/** The strips fill towards the viewer through the build and go dark just before the drop. */
const rise: Look = (out, s, u, m, time) => {
	const p = m.sectionPhase;
	const front = 1 - p * p * 1.02;
	const lit = u > front ? 1 : 0;
	const edge = bump(u - front, 0.035);
	const step = Math.floor(time / STEP_S);
	const sparkle = hash(s * 53.1 + Math.floor(u * 150) * 7.7 + step * 1.3) > 0.985 - 0.05 * p ? m.snare : 0;
	const hold = p > 1 - 0.5 / 16 ? 0 : 1; // half a beat of dark
	const gain = (lit * (0.14 + 0.5 * p) + 0.8 * edge + 0.9 * sparkle + 0.03) * hold;
	if (sparkle > 0.3 || edge > 0.5) mix(out, AMBER, WHITE, Math.max(sparkle, edge), gain);
	else mix(out, VIOLET, AMBER, p, gain);
};

/** The drop: one white flash, then every strip on the kick, a ripple leaving the middle. */
const burst: Look = (out, s, u, m) => {
	const flash = Math.exp(-m.sinceDrop * 2.2);
	const ring = bump(Math.abs(u - 0.5) - m.beatPhase * 0.55, 0.07) * (1 - m.beatPhase);
	const warm = m.beatInBar % 2 === 0;
	const sparkle = hash(s * 31.7 + Math.floor(u * 150) * 3.3 + Math.floor(m.t / STEP_S)) > 0.975 ? m.hat : 0;
	mix(out, warm ? MAGENTA : AMBER, WHITE, Math.min(1, ring * 0.7 + sparkle), 0.1 + 0.6 * m.kick + 0.7 * ring + 0.8 * sparkle);
	out[0] += flash * WHITE[0];
	out[1] += flash * WHITE[1];
	out[2] += flash * WHITE[2];
};

/** Two waves cross the strips in opposite directions and pump with the kick. */
const weave: Look = (out, s, u, m, time) => {
	const a = bump(fract(u - time / BAR_S - s / STRIPS) - 0.5, 0.11);
	const b = bump(fract(u + time / (BAR_S / 2) + s / STRIPS) - 0.5, 0.07);
	const pump = 0.45 + 0.55 * m.kick;
	out[0] = (AMBER[0] * a + CYAN[0] * b) * pump + 0.04;
	out[1] = (AMBER[1] * a + CYAN[1] * b) * pump + 0.03;
	out[2] = (AMBER[2] * a + CYAN[2] * b) * pump + 0.05;
};

/** One entry per four bars of the loop. */
const SCHEDULE: { look: Look; info: LookInfo; fadeBeats: number }[] = [
	{ look: pulse, info: { id: 'pulse', reason: 'steady groove → a look that rides the kick' }, fadeBeats: 1 },
	{ look: chase, info: { id: 'chase', reason: 'four bars shown → change on the phrase, keep the energy' }, fadeBeats: 1 },
	{ look: swell, info: { id: 'swell', reason: 'the lows left → a break: calm, nothing flashes' }, fadeBeats: 2 },
	{ look: rise, info: { id: 'rise', reason: 'tension building → fill towards the drop' }, fadeBeats: 2 },
	{ look: burst, info: { id: 'burst', reason: 'the drop → the hardest look, a cut and not a fade' }, fadeBeats: 0 },
	{ look: weave, info: { id: 'weave', reason: 'peak held four bars → vary, stay bright' }, fadeBeats: 1 }
];

const slot = (m: Music) => Math.floor(m.bar / 4) % SCHEDULE.length;

export function lookAt(m: Music): LookInfo {
	return SCHEDULE[slot(m)].info;
}

const scratchA = new Float32Array(3);
const scratchB = new Float32Array(3);

/**
 * Renders the frame at a time into `out`: STRIPS × n pixels, RGB in linear light (values above 1 clip later).
 * `u` runs from 0 at the viewer to 1 at the far end of a strip.
 */
export function renderFrame(out: Float32Array, n: number, time: number): Music {
	const m = musicAt(time);
	const k = slot(m);
	const cur = SCHEDULE[k];
	const prev = SCHEDULE[(k + SCHEDULE.length - 1) % SCHEDULE.length];
	const beatsIn = (m.t - k * 4 * BAR_S) / BEAT_S;
	const w = cur.fadeBeats > 0 && beatsIn < cur.fadeBeats ? beatsIn / cur.fadeBeats : 1;
	for (let s = 0; s < STRIPS; s++) {
		for (let i = 0; i < n; i++) {
			const u = i / (n - 1);
			cur.look(scratchA, s, u, m, time);
			if (w < 1) {
				prev.look(scratchB, s, u, m, time);
				scratchA[0] = scratchB[0] + (scratchA[0] - scratchB[0]) * w;
				scratchA[1] = scratchB[1] + (scratchA[1] - scratchB[1]) * w;
				scratchA[2] = scratchB[2] + (scratchA[2] - scratchB[2]) * w;
			}
			const o = (s * n + i) * 3;
			out[o] = scratchA[0];
			out[o + 1] = scratchA[1];
			out[o + 2] = scratchA[2];
		}
	}
	return m;
}
