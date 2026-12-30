// Every word of the page, in English. de.ts has the same shape; a text added here is added there.
export const en = {
	lang: 'en',
	home: '/',
	other: { lang: 'de', href: '/de', label: 'DE', aria: 'Deutsch' },
	meta: {
		title: 'GlitterMachine – a light show that listens',
		description:
			'An autonomous audio-reactive LED show engine. It listens to the DJ’s master output and runs a coherent light show for a whole night on stock WLED controllers, without an operator.'
	},
	nav: {
		menu: 'Menu',
		close: 'Close the menu',
		top: 'GlitterMachine, to the top',
		sections: 'Sections',
		how: 'How it works',
		night: 'The night',
		measured: 'Measured',
		tempo: 'Tempo',
		hardware: 'Hardware',
		state: 'Principles',
		changes: 'What changed',
		source: 'Source'
	},
	hero: {
		eyebrow: 'Autonomous LED show engine',
		h1: 'A light show that listens.',
		sub: 'GlitterMachine listens to the DJ’s master output and runs a coherent light show for a whole night, on addressable LEDs behind stock WLED controllers. Without an operator.',
		cta: 'How it works',
		cta2: 'See the hardware'
	},
	stage: {
		aria: 'What the sketch above is doing',
		hears: 'hears',
		decides: 'decides',
		soundOn: 'Hear it',
		soundOff: 'Sound off',
		note: 'A sketch in your browser: a synthetic loop and six looks written for this page, not the engine.',
		reasons: {
			pulse: 'steady groove → a look that rides the kick',
			chase: 'four bars shown → change on the phrase, keep the energy',
			swell: 'the lows left → a break: calm, nothing flashes',
			rise: 'tension building → fill towards the drop',
			burst: 'the drop → the hardest look, a cut and not a fade',
			weave: 'peak held four bars → vary, stay bright'
		} as Record<string, string>
	},
	how: {
		eyebrow: 'How it works',
		h2: 'It hears, it decides, it shows.',
		intro:
			'Most audio-reactive lighting turns loudness into brightness. That is exciting for a minute and tiring for a night. GlitterMachine keeps the three jobs apart, so that what it shows is a decision and not a reflex.',
		steps: [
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
				body: 'A director chooses from a catalogue of 90 looks and effects by energy, by tempo, by the plan for the night and by what it has already shown. Every decision is logged with its reason.',
				list: ['Cooldowns and dwell times', 'Variations and transitions', 'A plan for the night', 'A seed: the same night twice']
			},
			{
				n: '03',
				verb: 'Shows',
				title: 'Pixels, sixty times a second',
				body: 'Looks are rendered in linear light on the real geometry of the room and sent over DDP to stock WLED controllers. Beats are announced early by the measured latency, so light lands on the kick.',
				list: ['OKLab palettes', 'Strobe and brightness limits', 'Estimated current per output', 'Temporal dither']
			}
		]
	},
	night: {
		eyebrow: 'The night',
		h2: 'A whole night, not a loop.',
		intro:
			'A room at eleven is not the room at three. The director follows a plan for the night: how intense the light may be, which palettes belong to which hour, and when strobes are allowed at all. Inside that, the music decides.',
		caption:
			'The example arc that ships with the engine, as intensity over the hours since the doors opened. An arc is a small JSON file; a show can start anywhere in it.',
		arc: {
			title: 'The plan for a club night',
			desc: 'Intensity over eight hours: doors at 30 %, warm-up at 50 % after one hour, peak at 95 % after two and a half hours, late at 80 %, closing at 45 % after seven hours, lights up at 25 % after eight. Strobes are allowed from the peak until closing.',
			strobes: 'strobes allowed',
			points: ['doors', 'warm-up', 'peak', 'late', 'closing', 'lights up']
		}
	},
	measured: {
		eyebrow: 'Measured',
		h2: 'Numbers that were measured, and where.',
		intro:
			'The engine is strict about the difference between what it knows and what it guesses. So is this page: each figure below comes from a run, and says on what.',
		items: [
			{ figure: '90', unit: 'looks', text: 'Looks and effects in the catalogue, each checked for whether it answers the music.', where: 'counted in the catalogue' },
			{ figure: '164×', unit: 'real time', text: 'A track of 7:10 analysed offline in 2.6 seconds. A six-hour night simulates in minutes.', where: 'measured on a laptop' },
			{ figure: '60', unit: 'fps', text: 'Held on a single-board computer with 1,140 LEDs and the director running, over five minutes.', where: 'measured on a single-board computer' },
			{ figure: '38', unit: 'µs', text: 'For one 2,048-point FFT, with two bytes allocated: 0.4 % of a core at a hundred hops a second.', where: 'measured on a laptop' }
		]
	},
	run: {
		eyebrow: 'Before the first strip hangs',
		h2: 'Simulate the night. Then replay it.',
		intro:
			'The simulation is deterministic and faster than real time, so a recorded set can be run through the director offline: every decision with its reason, the night’s metrics, and a verdict. The same run plays back in the browser with sound, on a timeline to click through.',
		intro2: 'The page that runs the show has four places, and a phone opens on the first.',
		termAria: 'Example commands',
		comments: ['# play a file onto the virtual installation', '# what would the director do? offline, with reasons', '# the product: a live input, all night'],
		places: [
			{ name: 'Show', text: 'Status, blackout, the next look, brightness, house lights, strobes, and where the night is. Four buttons note how a drop or a look was. A phone opens here.' },
			{ name: 'Design', text: 'The room, the looks, their layers and the palette, on a virtual installation that shows what the LEDs will.' },
			{ name: 'Analyse', text: 'Judge a look, compare two, and see what the engine hears while it hears it.' },
			{ name: 'Setup', text: 'The input, the controllers found on the network, Wi-Fi, and the box itself.' }
		]
	},
	tempo: {
		eyebrow: 'Tempo',
		h2: 'Its own ears, or the booth’s clock.',
		intro:
			'The engine finds the beat in what it hears. Where the booth already knows the tempo, it can take it from there instead, over Ableton Link or Pro DJ Link. It follows and never leads.',
		intro2:
			'Either way its own ears stay on: energy, breaks, builds and drops are always what the engine hears, not what a deck reports. The source is chosen in Setup and can change while the show runs.',
		sources: [
			{ name: 'The audio', note: 'default', text: 'Tempo, beat and bar found in the master output. Nothing to connect, and it works with any DJ, any deck and any band.' },
			{ name: 'Ableton Link', note: '', text: 'Joins the Link session on the network and takes tempo and beat from it: djay Pro, rekordbox in performance mode, Traktor, Live.' },
			{ name: 'Pro DJ Link', note: 'not yet tested on players', text: 'Reads the master deck of a CDJ network: the tempo, the place in the bar, and the phrases of tracks that were analysed in rekordbox.' }
		]
	},
	hardware: {
		eyebrow: 'Hardware',
		h2: 'Built for the gear that is already there.',
		intro: 'No custom firmware and no special fixtures. If WLED drives it, GlitterMachine can light it.',
		items: [
			{ name: 'Controllers', text: 'Stock WLED, unmodified. Found on the network by mDNS, driven over DDP, watched for health.' },
			{ name: 'LEDs', text: 'Whatever addressable strip the controllers drive, placed in the room as lines, with named fields the looks use.' },
			{ name: 'Computer', text: 'A small Linux box or a laptop with Node 22. A class-compliant USB audio interface takes the master output.' },
			{ name: 'Maps in', text: 'A WLED ledmap, a Pixelblaze map or an xLights model becomes an installation file.' },
			{ name: 'Shows out', text: 'A simulated night exports as FSEQ v2, the frames included, for xLights and Falcon Player.' },
			{ name: 'A desk, if you want one', text: 'A tablet or a lighting desk can talk to the engine over OSC, and a cue list can run beside the director.' }
		],
		cases: {
			title: 'Two purpose-built cases',
			intro: 'The parts of an installation go into two cases built for them, with clips for a DIN rail: one for the brain, one for each group of strips. These are the designs they are built from.',
			hint: 'Drag to turn it.',
			loading: 'Loading the model …',
			failed: 'The 3D view could not be shown in this browser.',
			items: [
				{
					name: 'Engine Box',
					text: 'The single-board computer, a network switch, the USB audio interface and their 5 V supply. In the walls: mains in, audio in on two RCA sockets, USB, and three Ethernet sockets.',
					alt: '3D model of the control case, which can be turned.',
					labels: {
						mains: 'Mains in',
						audio: 'Audio in, L and R',
						usb: 'USB',
						eth: 'Ethernet × 3',
						computer: 'Single-board computer',
						switch: 'Network switch',
						interface: 'USB audio interface',
						psu: '5 V supply'
					} as Record<string, string>
				},
				{
					name: 'Light Box',
					text: 'A 12 V supply, a WLED controller and a distribution block with a fuse on every line. In the walls: mains in, Ethernet in, and four XLR outputs that carry 12 V and data to the strips.',
					alt: '3D model of the power node case, which can be turned.',
					labels: {
						mains: 'Mains in',
						eth: 'Ethernet in',
						out: '4 × out: 12 V and data',
						psu: '12 V supply',
						controller: 'WLED controller',
						block: 'Distribution block'
					} as Record<string, string>
				}
			]
		},
		room: {
			title: 'What the boxes bring',
			intro: 'Beyond the show itself.',
			items: [
				{ name: 'Its own Wi-Fi', text: 'An access point of its own. No router, no internet.' },
				{ name: 'Or the house network', text: 'A network of your choice, with its own as the way back.' },
				{ name: 'Remote on any phone', text: 'A page in the browser. Nothing to install.' },
				{ name: 'Blackout and house lights', text: 'One tap each, next to brightness, strobes and the next look.' },
				{ name: 'Controllers found', text: 'WLED controllers show up by themselves, on cable and Wi-Fi.' },
				{ name: 'Recovers on its own', text: 'After a restart the show takes up where it was.' }
			]
		}
	},
	open: {
		eyebrow: 'Licence',
		h2: 'An engine you can read, and write for.',
		p1: 'The engine is licensed under MPL-2.0. The three packages that form its contract are MIT: the musical state every layer reads, the SDK an effect is written against, and the protocol between the engine and any UI.',
		p2: 'An effect declares its descriptor and its parameters, is handed the music and the points of the room, and is checked by the same conformance run as the built-in ones: valid schema, clamped parameters, two runs equal, a budget per frame, a flat heap.',
		cta: 'Read the source'
	},
	state: {
		eyebrow: 'Principles',
		h2: 'Built to run a night on its own.',
		intro:
			'Analysis, catalogue, director, output, simulator and the operator page are one engine, written to be left alone for hours: it watches its inputs and its controllers, recovers its state after a restart, and says plainly what it knows and what it estimates.',
		principles: [
			'Every estimate carries a confidence.',
			'Nothing claims a capability it does not have.',
			'A failing input is a status, never a crash.',
			'The same input gives the same show, byte for byte.',
			'No allocation in the frame path.'
		]
	},
	share: {
		title: 'Share',
		native: 'Share …',
		copy: 'Copy link',
		copied: 'Copied',
		email: 'E-mail',
		via: 'share this page there, in a new tab'
	},
	footer: {
		tagline: 'An autonomous audio-reactive LED show engine.',
		marks: 'WLED, Ableton Link, Pro DJ Link, xLights and Pixelblaze belong to their owners; GlitterMachine is not affiliated with them.'
	}
};

export type Content = typeof en;
