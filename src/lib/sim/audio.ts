// The synthetic track made audible with Web Audio. The kick, the clap and the roll of the build follow the
// pattern the lights read (track.ts). Around them as little as possible: one bass note that rolls, one muffled
// chord that falls into an echo, swung hats and a rim. No melody, no bells, no crash, no chord changes: it is
// meant to be hypnotic, and warm because everything bright is filtered away.
// Scheduled a little ahead of the audio clock.

import { BAR_S, BEAT_S, STEP_S, STEPS, eventsAt, sectionOfBar } from './track';

// D minor seventh, low: D, F, A, C. One chord for the whole loop.
const CHORD = [146.83, 174.61, 220.0, 261.63];
const D2 = 73.42;
/** The bass by sixteenth: one note, off the beats, which the kick has. */
const BASS: Record<number, number> = { 2: D2, 6: D2, 7: D2, 10: D2, 14: D2 };
const BASS_PEAK: Record<number, number> = { ...BASS, 3: D2, 11: D2, 15: 65.41 };
/** How late every second sixteenth comes, as a share of a sixteenth. */
const SWING = 0.17;

export class TrackAudio {
	private ctx: AudioContext;
	private master: GainNode;
	/** Everything that is not a drum; the kick pushes it down a little. */
	private music: GainNode;
	/** What is sent here comes back as an echo, three sixteenths later, duller each time. */
	private echo: GainNode;
	private noise: AudioBuffer;
	private timer: ReturnType<typeof setInterval> | undefined;
	/** The audio-clock time at which the track's time was zero. */
	private origin = 0;
	private nextStep = 0;

	constructor() {
		// On an iPhone the ring/silent switch mutes a page's Web Audio unless the page says it is playing media.
		const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
		if (session) session.type = 'playback';
		const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
		const ctx = (this.ctx = new Ctx({ latencyHint: 'interactive' }));
		const comp = ctx.createDynamicsCompressor();
		comp.threshold.value = -16;
		comp.ratio.value = 3;
		this.master = ctx.createGain();
		this.master.gain.value = 0;
		this.master.connect(comp).connect(ctx.destination);
		this.music = ctx.createGain();
		this.music.connect(this.master);

		this.echo = ctx.createGain();
		const delay = ctx.createDelay(1);
		delay.delayTime.value = STEP_S * 3;
		const feedback = ctx.createGain();
		feedback.gain.value = 0.55;
		const damp = ctx.createBiquadFilter();
		damp.type = 'lowpass';
		damp.frequency.value = 1500;
		const thin = ctx.createBiquadFilter();
		thin.type = 'highpass';
		thin.frequency.value = 250;
		const wet = ctx.createGain();
		wet.gain.value = 0.6;
		this.echo.connect(delay).connect(damp).connect(thin).connect(feedback).connect(delay);
		thin.connect(wet).connect(this.music);

		this.noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
		const d = this.noise.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}

	/** Starts sounding so that the track is at `trackTime` now. */
	async start(trackTime: number): Promise<void> {
		// Asked for at once, inside the tap that led here, and not waited for: on iOS the answer can be late, and
		// the clock simply stands still until the output runs.
		void this.ctx.resume().catch(() => {});
		const now = this.ctx.currentTime;
		this.origin = now - trackTime;
		this.nextStep = Math.floor(trackTime / STEP_S) + 1;
		this.master.gain.cancelScheduledValues(now);
		this.master.gain.setValueAtTime(0, now);
		this.master.gain.linearRampToValueAtTime(0.62, now + 0.25);
		this.timer = setInterval(() => this.schedule(), 40);
		this.schedule();
	}

	/** The track's time as it is heard now: the audio clock, less what the output still holds back. */
	time(): number {
		const held = this.ctx.outputLatency || this.ctx.baseLatency || 0;
		return this.ctx.currentTime - this.origin - held;
	}

	async stop(): Promise<void> {
		clearInterval(this.timer);
		this.timer = undefined;
		const now = this.ctx.currentTime;
		this.master.gain.cancelScheduledValues(now);
		this.master.gain.setTargetAtTime(0, now, 0.03);
		await new Promise((r) => setTimeout(r, 150));
		await this.ctx.suspend();
	}

	async close(): Promise<void> {
		clearInterval(this.timer);
		await this.ctx.close();
	}

	private schedule(): void {
		const until = this.ctx.currentTime + 0.16;
		while (this.origin + this.nextStep * STEP_S < until) {
			const at = Math.max(this.origin + this.nextStep * STEP_S, this.ctx.currentTime);
			this.play(this.nextStep, at);
			this.nextStep++;
		}
	}

	private play(step: number, on: number): void {
		const e = eventsAt(step);
		const s = ((step % STEPS) + STEPS) % STEPS;
		const bar = Math.floor(s / 16);
		const i = s % 16;
		const section = sectionOfBar(bar);
		const peak = section === 'peak';
		const groove = section === 'groove';
		// The drums the lights follow stay on the grid; everything else leans back on the odd sixteenths.
		const at = on + (i % 2 === 1 ? SWING * STEP_S : 0);

		if (e.kick) this.kick(on);
		if (e.clap) this.clap(on);
		if (e.snare) {
			// The roll of the build: a shaker that gets louder and brighter, not a snare drum.
			const through = (s - 12 * 16) / 64;
			this.noiseHit(on, 'bandpass', 3500 + 4500 * through, 0.05 + 0.16 * through, 0.05, this.master);
		}

		if (groove || peak) {
			// Hats on every sixteenth, soft, the offbeat one open.
			this.noiseHit(at, 'highpass', 9000, i % 4 === 2 ? 0.0 : i % 2 ? 0.03 : 0.05, 0.03, this.master);
			if (i % 4 === 2) this.noiseHit(at, 'highpass', 7500, peak ? 0.085 : 0.065, peak ? 0.16 : 0.11, this.master);
			if (i === 10 || (bar % 2 === 1 && i === 15) || (peak && i === 7)) this.rim(at);

			const note = (peak ? BASS_PEAK : BASS)[i];
			if (note) this.bass(at, note, i === 7 || i === 3 || i === 11 ? 0.09 : 0.15);

			// The chord: the same place every bar, the filter a little more open every bar of the groove.
			const open = peak ? 1100 : 450 + 45 * bar;
			if (i === 3 || i === 10 || (peak && i === 13)) this.chord(at, open, peak ? 0.07 : 0.055);
		} else if (section === 'break') {
			if (i === 0) this.pad(on, 0.05);
			if (i % 4 === 2 && bar >= 10) this.noiseHit(at, 'highpass', 9000, 0.035, 0.04, this.master);
			if (i === 10) this.chord(at, 500, 0.045);
		} else {
			// The build: the chord again and again, its filter opening, over the drone.
			const through = (s - 12 * 16) / 64;
			if (i === 0) this.pad(on, 0.04);
			if (i % 4 === 2 || (through > 0.5 && i % 2 === 0)) this.chord(at, 450 + 1800 * through * through, 0.035 + 0.035 * through);
			if (e.riser) this.riser(on, 4 * BAR_S);
		}
	}

	/** A round, deep kick: little click, long body. */
	private kick(at: number): void {
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.frequency.setValueAtTime(125, at);
		o.frequency.exponentialRampToValueAtTime(46, at + 0.09);
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(1, at + 0.004);
		g.gain.exponentialRampToValueAtTime(0.001, at + 0.36);
		o.connect(g).connect(this.master);
		o.start(at);
		o.stop(at + 0.38);
		const duck = this.music.gain;
		duck.cancelScheduledValues(at);
		duck.setValueAtTime(0.5, at);
		duck.linearRampToValueAtTime(1, at + BEAT_S * 0.6);
	}

	private noiseHit(at: number, type: BiquadFilterType, freq: number, level: number, dur: number, out: AudioNode): void {
		if (level <= 0) return;
		const src = this.ctx.createBufferSource();
		src.buffer = this.noise;
		const f = this.ctx.createBiquadFilter();
		f.type = type;
		f.frequency.value = freq;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(level, at);
		g.gain.exponentialRampToValueAtTime(0.001, at + dur);
		src.connect(f).connect(g).connect(out);
		src.start(at, Math.random());
		src.stop(at + dur + 0.02);
	}

	/** Three short bursts and a tail, a little of it into the echo. */
	private clap(at: number): void {
		for (const d of [0, 0.012, 0.024]) this.noiseHit(at + d, 'bandpass', 1300, 0.13, 0.02, this.master);
		this.noiseHit(at + 0.032, 'bandpass', 1150, 0.17, 0.14, this.master);
		this.noiseHit(at + 0.032, 'bandpass', 1150, 0.05, 0.1, this.echo);
	}

	/** A dry tick of wood. */
	private rim(at: number): void {
		const o = this.ctx.createOscillator();
		o.type = 'triangle';
		o.frequency.value = 1750;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.11, at);
		g.gain.exponentialRampToValueAtTime(0.001, at + 0.028);
		o.connect(g);
		g.connect(this.master);
		g.connect(this.echo);
		o.start(at);
		o.stop(at + 0.04);
	}

	/** A sub with a little edge so that it is heard on small speakers too. */
	private bass(at: number, hz: number, dur: number): void {
		const sub = this.ctx.createOscillator();
		sub.frequency.value = hz;
		const edge = this.ctx.createOscillator();
		edge.type = 'triangle';
		edge.frequency.value = hz * 2;
		const eg = this.ctx.createGain();
		eg.gain.value = 0.3;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(0.42, at + 0.008);
		g.gain.setValueAtTime(0.42, at + dur * 0.6);
		g.gain.exponentialRampToValueAtTime(0.001, at + dur);
		sub.connect(g);
		edge.connect(eg).connect(g);
		g.connect(this.music);
		sub.start(at);
		edge.start(at);
		sub.stop(at + dur + 0.02);
		edge.stop(at + dur + 0.02);
	}

	/** The dub chord: short, behind a filter that closes at once, most of it sent into the echo. */
	private chord(at: number, bright: number, level: number): void {
		const f = this.ctx.createBiquadFilter();
		f.type = 'lowpass';
		f.Q.value = 1.2;
		f.frequency.setValueAtTime(bright, at);
		f.frequency.exponentialRampToValueAtTime(Math.max(180, bright * 0.25), at + 0.16);
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(level, at + 0.006);
		g.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
		for (const hz of CHORD) {
			for (const cents of [-6, 6]) {
				const o = this.ctx.createOscillator();
				o.type = 'sawtooth';
				o.frequency.value = hz;
				o.detune.value = cents;
				o.connect(f);
				o.start(at);
				o.stop(at + 0.22);
			}
		}
		f.connect(g);
		g.connect(this.music);
		g.connect(this.echo);
	}

	/** One bar of a drone, root and fifth, soft waves, slow in and out. */
	private pad(at: number, level: number): void {
		const f = this.ctx.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.setValueAtTime(450, at);
		f.frequency.linearRampToValueAtTime(800, at + BAR_S);
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(level, at + 0.5);
		g.gain.setValueAtTime(level, at + BAR_S - 0.1);
		g.gain.linearRampToValueAtTime(0.0001, at + BAR_S + 0.5);
		f.connect(g).connect(this.music);
		for (const hz of [73.42, 146.83, 220.0]) {
			for (const cents of [-7, 7]) {
				const o = this.ctx.createOscillator();
				o.type = 'triangle';
				o.frequency.value = hz;
				o.detune.value = cents;
				o.connect(f);
				o.start(at);
				o.stop(at + BAR_S + 0.55);
			}
		}
	}

	/** Air through the build, gone half a beat before the drop. */
	private riser(at: number, dur: number): void {
		const src = this.ctx.createBufferSource();
		src.buffer = this.noise;
		src.loop = true;
		const f = this.ctx.createBiquadFilter();
		f.type = 'bandpass';
		f.Q.value = 0.9;
		f.frequency.setValueAtTime(500, at);
		f.frequency.exponentialRampToValueAtTime(6000, at + dur);
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(0.07, at + dur - 0.25);
		g.gain.linearRampToValueAtTime(0.0001, at + dur - 0.2);
		src.connect(f).connect(g).connect(this.master);
		src.start(at);
		src.stop(at + dur);
	}
}
