// The synthetic track of the hero: 24 bars at 128 BPM that loop. What sounds (audio.ts) and what lights
// (looks.ts) both read this file, so the two cannot drift apart.
//
// This is a sketch for the page. It is not the engine: the engine analyses real audio and knows none of this
// in advance.

export const BPM = 128;
export const BEAT_S = 60 / BPM;
export const STEP_S = BEAT_S / 4; // a sixteenth
export const BAR_S = BEAT_S * 4;
export const BARS = 24;
export const STEPS = BARS * 16;
export const LOOP_S = BARS * BAR_S;

export type Section = 'groove' | 'break' | 'build' | 'peak';

/** Where each section starts, in bars. */
export const SECTIONS: { from: number; to: number; section: Section }[] = [
	{ from: 0, to: 8, section: 'groove' },
	{ from: 8, to: 12, section: 'break' },
	{ from: 12, to: 16, section: 'build' },
	{ from: 16, to: 24, section: 'peak' }
];

export function sectionOfBar(bar: number): Section {
	for (const s of SECTIONS) if (bar >= s.from && bar < s.to) return s.section;
	return 'groove';
}

export interface StepEvents {
	kick: boolean;
	hat: boolean;
	clap: boolean;
	snare: boolean;
	bass: boolean;
	/** The first step of a bar that carries the pad. */
	pad: boolean;
	/** The first step of the build: the riser starts here. */
	riser: boolean;
}

/** What sounds on one sixteenth of the loop. */
export function eventsAt(step: number): StepEvents {
	const s = ((step % STEPS) + STEPS) % STEPS;
	const bar = Math.floor(s / 16);
	const i = s % 16;
	const section = sectionOfBar(bar);
	const beat = i % 4 === 0;
	const off = i % 4 === 2;
	const e: StepEvents = { kick: false, hat: false, clap: false, snare: false, bass: false, pad: false, riser: false };
	switch (section) {
		case 'groove':
			e.kick = beat;
			e.hat = off;
			e.clap = i === 4 || i === 12;
			e.bass = off;
			break;
		case 'break':
			e.pad = i === 0;
			e.hat = bar >= 10 && off;
			break;
		case 'build': {
			e.pad = i === 0;
			e.riser = bar === 12 && i === 0;
			const b = bar - 12;
			e.snare = b < 2 ? beat : b === 2 ? i % 2 === 0 : true;
			break;
		}
		case 'peak':
			e.kick = beat;
			e.hat = off || i % 4 === 3;
			e.clap = i === 4 || i === 12;
			e.bass = !beat;
			break;
	}
	return e;
}

export interface Music {
	/** Seconds into the loop. */
	t: number;
	bar: number;
	/** 0…3 */
	beatInBar: number;
	/** 0…1 inside the beat. */
	beatPhase: number;
	/** 0…1 inside the bar. */
	barPhase: number;
	section: Section;
	/** 0…1 through the section. */
	sectionPhase: number;
	/** Bars since the section began. */
	sectionBar: number;
	/** 0…1, how hard the music is. */
	energy: number;
	/** 1 on a kick, falling to 0 within the beat. */
	kick: number;
	/** The same for the snare of the build. */
	snare: number;
	/** The same for the hi-hat. */
	hat: number;
	/** Seconds since the drop, or Infinity before it. */
	sinceDrop: number;
}

function ageOf(pick: (e: StepEvents) => boolean, t: number): number {
	const now = Math.floor(t / STEP_S);
	for (let k = 0; k < 16; k++) {
		if (pick(eventsAt(now - k))) return t - (now - k) * STEP_S;
	}
	return Infinity;
}

/** The musical state at a time, in seconds; any time, the loop wraps. */
export function musicAt(time: number): Music {
	const t = ((time % LOOP_S) + LOOP_S) % LOOP_S;
	const beats = t / BEAT_S;
	const bar = Math.floor(beats / 4);
	const section = sectionOfBar(bar);
	const span = SECTIONS.find((s) => s.section === section && bar >= s.from && bar < s.to)!;
	const sectionPhase = (beats / 4 - span.from) / (span.to - span.from);
	const kickAge = ageOf((e) => e.kick, t);
	const snareAge = ageOf((e) => e.snare, t);
	const hatAge = ageOf((e) => e.hat, t);
	// Looking back across the start of the loop finds the end of the peak, which is what sounded before it.
	const env = (age: number, rate: number) => (Number.isFinite(age) ? Math.exp(-age * rate) : 0);
	let energy: number;
	if (section === 'groove') energy = 0.6;
	else if (section === 'break') energy = 0.22 - 0.06 * sectionPhase;
	else if (section === 'build') energy = 0.3 + 0.6 * sectionPhase * sectionPhase;
	else energy = 1;
	return {
		t,
		bar,
		beatInBar: Math.floor(beats) % 4,
		beatPhase: beats % 1,
		barPhase: (beats / 4) % 1,
		section,
		sectionPhase,
		sectionBar: bar - span.from,
		energy,
		kick: env(kickAge, 7),
		snare: env(snareAge, 14),
		hat: env(hatAge, 22),
		sinceDrop: section === 'peak' ? t - 16 * BAR_S : Infinity
	};
}
