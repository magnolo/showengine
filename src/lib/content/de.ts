// Jedes Wort der Seite, auf Deutsch. Gleiche Form wie en.ts.
import type { Content } from './en.ts';

export const de: Content = {
	lang: 'de',
	home: '/de',
	other: { lang: 'en', href: '/', label: 'EN', aria: 'English' },
	meta: {
		title: 'GlitterMachine – eine Lichtshow, die zuhört',
		description:
			'Eine autonome, audioreaktive LED-Show-Engine. Sie hört auf den Master-Ausgang des DJs und fährt eine stimmige Lichtshow durch die ganze Nacht, auf unveränderten WLED-Controllern und ohne Operator.'
	},
	nav: {
		menu: 'Menü',
		close: 'Menü schließen',
		top: 'GlitterMachine, nach oben',
		sections: 'Abschnitte',
		how: 'Funktionsweise',
		night: 'Die Nacht',
		measured: 'Gemessen',
		tempo: 'Tempo',
		hardware: 'Hardware',
		state: 'Prinzipien',
		changes: 'Neuerungen (Englisch)',
		source: 'Quellcode'
	},
	hero: {
		eyebrow: 'Autonome LED-Show-Engine',
		h1: 'Eine Lichtshow, die zuhört.',
		sub: 'GlitterMachine hört auf den Master-Ausgang des DJs und fährt eine stimmige Lichtshow durch die ganze Nacht – auf adressierbaren LEDs an unveränderten WLED-Controllern. Ohne Operator.',
		cta: 'So funktioniert es',
		cta2: 'Zur Hardware'
	},
	stage: {
		aria: 'Was die Skizze oben gerade tut',
		hears: 'hört',
		decides: 'wählt',
		soundOn: 'Anhören',
		soundOff: 'Ton aus',
		note: 'Eine Skizze in deinem Browser: ein synthetischer Loop und sechs Looks, für diese Seite geschrieben – nicht die Engine.',
		reasons: {
			pulse: 'stabiler Groove → ein Look, der auf der Kick reitet',
			chase: 'vier Takte gezeigt → Wechsel auf der Phrase, Energie halten',
			swell: 'die Bässe sind weg → ein Break: ruhig, nichts blitzt',
			rise: 'Spannung steigt → auffüllen bis zum Drop',
			burst: 'der Drop → der härteste Look, Schnitt statt Blende',
			weave: 'Peak seit vier Takten → variieren, hell bleiben'
		}
	},
	how: {
		eyebrow: 'Funktionsweise',
		h2: 'Sie hört, sie entscheidet, sie zeigt.',
		intro:
			'Die meiste audioreaktive Beleuchtung macht aus Lautstärke Helligkeit. Das ist eine Minute lang aufregend und eine Nacht lang ermüdend. GlitterMachine hält die drei Aufgaben auseinander – damit das, was sie zeigt, eine Entscheidung ist und kein Reflex.',
		steps: [
			{
				n: '01',
				verb: 'Hört',
				title: 'Der Master-Ausgang, sonst nichts',
				body: 'Ein Audioeingang. Daraus verfolgt die Engine Onsets, Tempo, die Phase des Beats und die Energie, und sie schätzt, was schwerer zu wissen ist: Breaks, Builds, Drops und wo die Phrase steht.',
				list: ['Kick und Bass-Schläge', 'Tempo und Beat-Phase', 'Breaks, Builds, Drops', 'Position in der Phrase']
			},
			{
				n: '02',
				verb: 'Entscheidet',
				title: 'Ein Regisseur mit Gedächtnis',
				body: 'Ein Regisseur wählt aus einem Katalog von 62 Looks und Effekten: nach Energie, nach Tempo, nach dem Plan für die Nacht und danach, was er schon gezeigt hat. Jede Entscheidung wird mit ihrem Grund protokolliert.',
				list: ['Cooldowns und Verweildauern', 'Variationen und Übergänge', 'Ein Plan für die Nacht', 'Ein Seed: dieselbe Nacht zweimal']
			},
			{
				n: '03',
				verb: 'Zeigt',
				title: 'Pixel, sechzigmal pro Sekunde',
				body: 'Looks werden in linearem Licht auf der echten Geometrie des Raums gerendert und per DDP an unveränderte WLED-Controller geschickt. Beats werden um die gemessene Latenz früher angekündigt, damit das Licht auf der Kick landet.',
				list: ['OKLab-Paletten', 'Grenzen für Strobe und Helligkeit', 'Geschätzter Strom pro Ausgang', 'Zeitliches Dithering']
			}
		]
	},
	night: {
		eyebrow: 'Die Nacht',
		h2: 'Eine ganze Nacht, kein Loop.',
		intro:
			'Ein Raum um elf ist nicht der Raum um drei. Der Regisseur folgt einem Plan für die Nacht: wie intensiv das Licht sein darf, welche Paletten zu welcher Stunde gehören und wann Strobes überhaupt erlaubt sind. Innerhalb davon entscheidet die Musik.',
		caption:
			'Der Beispielbogen, der mit der Engine kommt: Intensität über die Stunden seit dem Einlass. Ein Bogen ist eine kleine JSON-Datei; eine Show kann an jeder Stelle darin beginnen.',
		arc: {
			title: 'Der Plan für eine Clubnacht',
			desc: 'Intensität über acht Stunden: Einlass bei 30 %, Warm-up bei 50 % nach einer Stunde, Peak bei 95 % nach zweieinhalb Stunden, spät bei 80 %, Ausklang bei 45 % nach sieben Stunden, Licht an bei 25 % nach acht. Strobes sind vom Peak bis zum Ausklang erlaubt.',
			strobes: 'Strobes erlaubt',
			points: ['Einlass', 'Warm-up', 'Peak', 'spät', 'Ausklang', 'Licht an']
		}
	},
	measured: {
		eyebrow: 'Gemessen',
		h2: 'Zahlen, die gemessen wurden – und worauf.',
		intro:
			'Die Engine trennt streng zwischen dem, was sie weiß, und dem, was sie schätzt. Diese Seite auch: Jede Zahl unten stammt aus einem Lauf und sagt, worauf.',
		items: [
			{ figure: '62', unit: 'Looks', text: 'Looks und Effekte im Katalog, jeder darauf geprüft, ob er auf die Musik antwortet.', where: 'im Katalog gezählt' },
			{ figure: '164×', unit: 'Echtzeit', text: 'Ein Track von 7:10 offline in 2,6 Sekunden analysiert. Eine Nacht von sechs Stunden simuliert in Minuten.', where: 'auf einem Laptop gemessen' },
			{ figure: '60', unit: 'fps', text: 'Gehalten auf einem Einplatinencomputer mit 1.140 LEDs und laufendem Regisseur, über fünf Minuten.', where: 'auf einem Einplatinencomputer gemessen' },
			{ figure: '38', unit: 'µs', text: 'Für eine FFT mit 2.048 Punkten, bei zwei Bytes Allokation: 0,4 % eines Kerns bei hundert Hops pro Sekunde.', where: 'auf einem Laptop gemessen' }
		]
	},
	run: {
		eyebrow: 'Bevor der erste Streifen hängt',
		h2: 'Die Nacht simulieren. Dann wieder abspielen.',
		intro:
			'Die Simulation ist deterministisch und schneller als Echtzeit. Ein aufgenommenes Set lässt sich so offline durch den Regisseur schicken: jede Entscheidung mit ihrem Grund, die Kennzahlen der Nacht und ein Urteil. Derselbe Lauf spielt im Browser mit Ton wieder ab, auf einer Zeitleiste zum Durchklicken.',
		intro2: 'Die Seite, die die Show fährt, hat vier Orte, und ein Telefon öffnet den ersten.',
		termAria: 'Beispielbefehle',
		comments: ['# eine Datei auf der virtuellen Installation abspielen', '# was würde der Regisseur tun? offline, mit Gründen', '# das Produkt: ein Live-Eingang, die ganze Nacht'],
		places: [
			{ name: 'Show', text: 'Status, Blackout, der nächste Look, Helligkeit, Saallicht, Strobes und wo die Nacht steht. Ein Telefon öffnet hier.' },
			{ name: 'Design', text: 'Der Raum, die Looks, ihre Ebenen und die Palette – auf einer virtuellen Installation, die zeigt, was die LEDs zeigen werden.' },
			{ name: 'Analyse', text: 'Einen Look beurteilen, zwei vergleichen und sehen, was die Engine hört, während sie es hört.' },
			{ name: 'Setup', text: 'Der Eingang, die im Netz gefundenen Controller, WLAN und die Box selbst.' }
		]
	},
	tempo: {
		eyebrow: 'Tempo',
		h2: 'Die eigenen Ohren oder die Uhr der Booth.',
		intro:
			'Die Engine findet den Beat in dem, was sie hört. Wo die Booth das Tempo schon kennt, kann sie es stattdessen von dort nehmen, über Ableton Link oder Pro DJ Link. Sie folgt und führt nie.',
		intro2:
			'So oder so bleiben ihre eigenen Ohren an: Energie, Breaks, Builds und Drops sind immer das, was die Engine hört, nicht das, was ein Deck meldet. Die Quelle wird im Setup gewählt und lässt sich bei laufender Show wechseln.',
		sources: [
			{ name: 'Das Audio', note: 'Standard', text: 'Tempo, Beat und Takt aus dem Master-Ausgang. Nichts anzuschließen, und es funktioniert mit jedem DJ, jedem Deck und jeder Band.' },
			{ name: 'Ableton Link', note: '', text: 'Tritt der Link-Session im Netzwerk bei und nimmt Tempo und Beat von dort: djay Pro, rekordbox im Performance-Modus, Traktor, Live.' },
			{ name: 'Pro DJ Link', note: 'noch nicht an Playern getestet', text: 'Liest das Master-Deck eines CDJ-Netzwerks: das Tempo, die Stelle im Takt und die Phrasen der Tracks, die in rekordbox analysiert wurden.' }
		]
	},
	hardware: {
		eyebrow: 'Hardware',
		h2: 'Gebaut für das, was schon da ist.',
		intro: 'Keine eigene Firmware, keine besonderen Leuchten. Was WLED ansteuert, kann GlitterMachine beleuchten.',
		items: [
			{ name: 'Controller', text: 'WLED von der Stange, unverändert. Per mDNS im Netz gefunden, über DDP angesteuert, im Betrieb überwacht.' },
			{ name: 'LEDs', text: 'Jeder adressierbare Streifen, den die Controller ansteuern – als Linien im Raum platziert, mit benannten Feldern, die die Looks nutzen.' },
			{ name: 'Computer', text: 'Eine kleine Linux-Box oder ein Laptop mit Node 22. Ein class-compliant USB-Audiointerface nimmt den Master-Ausgang auf.' },
			{ name: 'Karten hinein', text: 'Aus einer WLED-Ledmap, einer Pixelblaze-Map oder einem xLights-Modell wird eine Installationsdatei.' },
			{ name: 'Shows hinaus', text: 'Eine simulierte Nacht lässt sich samt Frames als FSEQ v2 exportieren, für xLights und Falcon Player.' },
			{ name: 'Ein Pult, wenn du eines willst', text: 'Ein Tablet oder ein Lichtpult spricht per OSC mit der Engine, und eine Cue-Liste kann neben dem Regisseur laufen.' }
		],
		cases: {
			title: 'Zwei eigens gebaute Gehäuse',
			intro: 'Die Teile einer Installation kommen in zwei dafür gebaute Gehäuse mit Clips für die Hutschiene: eines für das Gehirn, eines für jede Streifengruppe. Das sind die Entwürfe, nach denen sie gebaut werden.',
			hint: 'Zum Drehen ziehen.',
			loading: 'Modell wird geladen …',
			failed: 'Die 3D-Ansicht kann in diesem Browser nicht gezeigt werden.',
			items: [
				{
					name: 'Engine Box',
					text: 'Der Einplatinencomputer, ein Netzwerk-Switch, das USB-Audiointerface und ihr 5-V-Netzteil. In den Wänden: Netzeingang, Audioeingang auf zwei Cinch-Buchsen, USB und drei Ethernet-Buchsen.',
					alt: '3D-Modell des Steuergehäuses, das sich drehen lässt.',
					labels: {
						mains: 'Netzeingang',
						audio: 'Audio ein, L und R',
						usb: 'USB',
						eth: 'Ethernet × 3',
						computer: 'Einplatinencomputer',
						switch: 'Netzwerk-Switch',
						interface: 'USB-Audiointerface',
						psu: '5-V-Netzteil'
					}
				},
				{
					name: 'Light Box',
					text: 'Ein 12-V-Netzteil, ein WLED-Controller und ein Verteilerblock mit einer Sicherung auf jeder Leitung. In den Wänden: Netzeingang, Ethernet-Eingang und vier XLR-Ausgänge, die 12 V und Daten zu den Streifen führen.',
					alt: '3D-Modell des Power-Node-Gehäuses, das sich drehen lässt.',
					labels: {
						mains: 'Netzeingang',
						eth: 'Ethernet ein',
						out: '4 × Ausgang: 12 V und Daten',
						psu: '12-V-Netzteil',
						controller: 'WLED-Controller',
						block: 'Verteilerblock'
					}
				}
			]
		},
		room: {
			title: 'Was die Boxen mitbringen',
			intro: 'Über die Show hinaus.',
			items: [
				{ name: 'Eigenes WLAN', text: 'Ein eigener Access Point. Kein Router, kein Internet.' },
				{ name: 'Oder das Hausnetz', text: 'Ein Netz deiner Wahl, mit dem eigenen als Weg zurück.' },
				{ name: 'Fernbedienung auf jedem Telefon', text: 'Eine Seite im Browser. Nichts zu installieren.' },
				{ name: 'Blackout und Saallicht', text: 'Je ein Tipp, neben Helligkeit, Strobes und dem nächsten Look.' },
				{ name: 'Controller gefunden', text: 'WLED-Controller tauchen von selbst auf, am Kabel und im WLAN.' },
				{ name: 'Erholt sich von selbst', text: 'Nach einem Neustart macht die Show dort weiter, wo sie war.' }
			]
		}
	},
	open: {
		eyebrow: 'Lizenz',
		h2: 'Eine Engine zum Lesen – und zum Erweitern.',
		p1: 'Die Engine steht unter MPL-2.0. Die drei Pakete, die ihren Vertrag bilden, sind MIT-lizenziert: der musikalische Zustand, den jede Schicht liest, das SDK, gegen das ein Effekt geschrieben wird, und das Protokoll zwischen der Engine und jeder Oberfläche.',
		p2: 'Ein Effekt deklariert seinen Deskriptor und seine Parameter, bekommt die Musik und die Punkte des Raums und wird vom selben Konformitätslauf geprüft wie die eingebauten: gültiges Schema, begrenzte Parameter, zwei Läufe gleich, ein Budget pro Frame, ein flacher Heap.',
		cta: 'Quellcode lesen'
	},
	state: {
		eyebrow: 'Prinzipien',
		h2: 'Gebaut, um eine Nacht allein zu fahren.',
		intro:
			'Analyse, Katalog, Regisseur, Ausgabe, Simulator und die Bedienseite sind eine Engine, geschrieben, um stundenlang allein zu laufen: Sie überwacht ihre Eingänge und ihre Controller, findet nach einem Neustart ihren Zustand wieder und sagt klar, was sie weiß und was sie schätzt.',
		principles: [
			'Jede Schätzung trägt eine Konfidenz.',
			'Nichts behauptet eine Fähigkeit, die es nicht hat.',
			'Ein ausgefallener Eingang ist ein Status, nie ein Absturz.',
			'Derselbe Eingang ergibt dieselbe Show, Byte für Byte.',
			'Keine Allokation im Frame-Pfad.'
		]
	},
	share: {
		title: 'Teilen',
		native: 'Teilen …',
		copy: 'Link kopieren',
		copied: 'Kopiert',
		email: 'E-Mail',
		via: 'diese Seite dort teilen, in neuem Tab'
	},
	footer: {
		tagline: 'Eine autonome, audioreaktive LED-Show-Engine.',
		marks: 'WLED, Ableton Link, Pro DJ Link, xLights und Pixelblaze gehören ihren jeweiligen Inhabern; GlitterMachine steht in keiner Verbindung zu ihnen.'
	}
};
