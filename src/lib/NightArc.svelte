<script lang="ts">
	// The plan for a night as the engine's example arc has it (arcs/club-night.json): intensity over the hours.
	const points = [
		{ atMin: 0, name: 'doors', intensity: 0.3 },
		{ atMin: 60, name: 'warm-up', intensity: 0.5 },
		{ atMin: 150, name: 'peak', intensity: 0.95 },
		{ atMin: 330, name: 'late', intensity: 0.8 },
		{ atMin: 420, name: 'closing', intensity: 0.45 },
		{ atMin: 480, name: 'lights up', intensity: 0.25 }
	];
	const strobeFrom = 150;
	const strobeTo = 420;

	const W = 960;
	const H = 300;
	const L = 36;
	const R = 36;
	const TOP = 52;
	const BASE = 232;
	const x = (min: number) => L + (min / 480) * (W - L - R);
	const y = (v: number) => BASE - v * (BASE - TOP);
	const clock = (min: number) => `+${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;

	const line = points
		.map((p, i) => {
			if (i === 0) return `M${x(p.atMin)},${y(p.intensity)}`;
			const q = points[i - 1];
			const mid = (x(q.atMin) + x(p.atMin)) / 2;
			return `C${mid},${y(q.intensity)} ${mid},${y(p.intensity)} ${x(p.atMin)},${y(p.intensity)}`;
		})
		.join(' ');
	const area = `${line} L${x(480)},${BASE} L${x(0)},${BASE} Z`;
</script>

<div class="scroll">
	<svg viewBox="0 0 {W} {H}" role="img" aria-labelledby="arc-title arc-desc">
		<title id="arc-title">The plan for a club night</title>
		<desc id="arc-desc">
			Intensity over eight hours: doors at 30 %, warm-up at 50 % after one hour, peak at 95 % after two and a half
			hours, late at 80 %, closing at 45 % after seven hours, lights up at 25 % after eight. Strobes are allowed
			from the peak until closing.
		</desc>
		<defs>
			<linearGradient id="arc-fill" x1="0" y1="0" x2="0" y2="1">
				<stop offset="0" stop-color="var(--accent)" stop-opacity="0.28" />
				<stop offset="1" stop-color="var(--accent)" stop-opacity="0" />
			</linearGradient>
		</defs>
		<line class="base" x1={L} y1={BASE} x2={W - R} y2={BASE} />
		<rect class="strobe" x={x(strobeFrom)} y={BASE + 34} width={x(strobeTo) - x(strobeFrom)} height="4" rx="2" />
		<text class="small" x={x(strobeFrom)} y={BASE + 58}>strobes allowed</text>
		<path d={area} fill="url(#arc-fill)" />
		<path class="curve" d={line} />
		{#each points as p, i (p.name)}
			<line class="drop" x1={x(p.atMin)} y1={y(p.intensity)} x2={x(p.atMin)} y2={BASE} />
			<circle cx={x(p.atMin)} cy={y(p.intensity)} r="5" />
			<text
				class="name"
				x={i === points.length - 1 ? x(p.atMin) - 14 : x(p.atMin)}
				y={i === points.length - 1 ? y(p.intensity) + 26 : y(p.intensity) - 16}
				text-anchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>{p.name}</text
			>
			<text
				class="small"
				x={x(p.atMin)}
				y={BASE + 20}
				text-anchor={i === 0 ? 'start' : i === points.length - 1 ? 'end' : 'middle'}>{clock(p.atMin)}</text
			>
		{/each}
	</svg>
</div>

<style>
	.scroll {
		overflow-x: auto;
	}
	svg {
		display: block;
		width: 100%;
		min-width: 640px;
		height: auto;
	}
	.base {
		stroke: var(--line-2);
	}
	.drop {
		stroke: var(--line-2);
		stroke-dasharray: 2 4;
	}
	.curve {
		fill: none;
		stroke: var(--accent);
		stroke-width: 2.5;
		stroke-linecap: round;
	}
	circle {
		fill: var(--bg);
		stroke: var(--accent);
		stroke-width: 2.5;
	}
	.strobe {
		fill: var(--warn);
		opacity: 0.8;
	}
	text {
		fill: var(--ink);
		font-size: 15px;
		font-weight: 600;
	}
	text.small {
		fill: var(--muted);
		font-size: 12.5px;
		font-weight: 400;
		font-family: var(--mono);
	}
</style>
