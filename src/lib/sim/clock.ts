// One clock for everything that plays the sketch's track: the hero sets it (the page clock, or the audio clock
// while sound is on), the backdrop reads it.
let source: () => number = () => performance.now() / 1000;

export const trackClock = {
	now: (): number => source(),
	set(fn: () => number): void {
		source = fn;
	}
};
