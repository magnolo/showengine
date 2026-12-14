// The synthetic track made audible with Web Audio: a kick, a hat, a clap, a bass, a pad and the build's snare
// roll and riser. Scheduled a little ahead of the audio clock from the same pattern the lights read.

import { BAR_S, STEP_S, eventsAt, sectionOfBar, STEPS } from './track';

export class TrackAudio {
	private ctx: AudioContext;
	private master: GainNode;
	private noise: AudioBuffer;
	private timer: ReturnType<typeof setInterval> | undefined;
	/** The audio-clock time at which the track's time was zero. */
	private origin = 0;
	private nextStep = 0;

	constructor() {
		this.ctx = new AudioContext({ latencyHint: 'interactive' });
		const comp = this.ctx.createDynamicsCompressor();
		this.master = this.ctx.createGain();
		this.master.gain.value = 0;
		this.master.connect(comp).connect(this.ctx.destination);
		this.noise = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate);
		const d = this.noise.getChannelData(0);
		for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
	}

	/** Starts sounding so that the track is at `trackTime` now. */
	async start(trackTime: number): Promise<void> {
		await this.ctx.resume();
		const now = this.ctx.currentTime;
		this.origin = now - trackTime;
		this.nextStep = Math.floor(trackTime / STEP_S) + 1;
		this.master.gain.cancelScheduledValues(now);
		this.master.gain.setValueAtTime(0, now);
		this.master.gain.linearRampToValueAtTime(0.55, now + 0.25);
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

	private play(step: number, at: number): void {
		const e = eventsAt(step);
		const s = ((step % STEPS) + STEPS) % STEPS;
		const bar = Math.floor(s / 16);
		if (e.kick) this.kick(at);
		if (e.hat) this.burst(at, 'highpass', 8000, 0.16, 0.045);
		if (e.clap) this.burst(at, 'bandpass', 1500, 0.3, 0.14);
		if (e.snare) {
			const through = sectionOfBar(bar) === 'build' ? (s - 12 * 16) / 64 : 0;
			this.burst(at, 'bandpass', 2200, 0.1 + 0.2 * through, 0.09);
		}
		if (e.bass) this.bass(at);
		if (e.pad) this.pad(at);
		if (e.riser) this.riser(at, 4 * BAR_S);
	}

	private kick(at: number): void {
		const o = this.ctx.createOscillator();
		const g = this.ctx.createGain();
		o.frequency.setValueAtTime(150, at);
		o.frequency.exponentialRampToValueAtTime(42, at + 0.11);
		g.gain.setValueAtTime(0.95, at);
		g.gain.exponentialRampToValueAtTime(0.001, at + 0.32);
		o.connect(g).connect(this.master);
		o.start(at);
		o.stop(at + 0.34);
	}

	private burst(at: number, type: BiquadFilterType, freq: number, level: number, dur: number): void {
		const src = this.ctx.createBufferSource();
		src.buffer = this.noise;
		const f = this.ctx.createBiquadFilter();
		f.type = type;
		f.frequency.value = freq;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(level, at);
		g.gain.exponentialRampToValueAtTime(0.001, at + dur);
		src.connect(f).connect(g).connect(this.master);
		src.start(at, Math.random() * 0.5);
		src.stop(at + dur + 0.02);
	}

	private bass(at: number): void {
		const o = this.ctx.createOscillator();
		o.type = 'sawtooth';
		o.frequency.value = 55;
		const f = this.ctx.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = 240;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.3, at);
		g.gain.exponentialRampToValueAtTime(0.001, at + 0.16);
		o.connect(f).connect(g).connect(this.master);
		o.start(at);
		o.stop(at + 0.18);
	}

	private pad(at: number): void {
		const f = this.ctx.createBiquadFilter();
		f.type = 'lowpass';
		f.frequency.value = 900;
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(0.05, at + 0.4);
		g.gain.setValueAtTime(0.05, at + BAR_S - 0.1);
		g.gain.linearRampToValueAtTime(0.0001, at + BAR_S + 0.4);
		f.connect(g).connect(this.master);
		for (const hz of [220, 261.63, 329.63]) {
			for (const cents of [-7, 7]) {
				const o = this.ctx.createOscillator();
				o.type = 'sawtooth';
				o.frequency.value = hz;
				o.detune.value = cents;
				o.connect(f);
				o.start(at);
				o.stop(at + BAR_S + 0.45);
			}
		}
	}

	private riser(at: number, dur: number): void {
		const src = this.ctx.createBufferSource();
		src.buffer = this.noise;
		src.loop = true;
		const f = this.ctx.createBiquadFilter();
		f.type = 'bandpass';
		f.Q.value = 1.4;
		f.frequency.setValueAtTime(400, at);
		f.frequency.exponentialRampToValueAtTime(7000, at + dur);
		const g = this.ctx.createGain();
		g.gain.setValueAtTime(0.0001, at);
		g.gain.linearRampToValueAtTime(0.2, at + dur - 0.25);
		g.gain.linearRampToValueAtTime(0.0001, at + dur - 0.2);
		src.connect(f).connect(g).connect(this.master);
		src.start(at);
		src.stop(at + dur);
	}
}
