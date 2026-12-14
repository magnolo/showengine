<script lang="ts">
	// The two cases as 3D objects: the CAD models (static/models/*.glb, exported from the designs and
	// compressed), with materials given here, the brand on the lid, and labels on the ports.
	// three.js is loaded only when the viewer scrolls into view.
	import { onMount } from 'svelte';
	import type { Content } from './content/en.ts';

	let { t }: { t: Content['hardware']['cases'] } = $props();

	import type { DKind } from './caseParts.ts';

	type LabelDef = { key: string; meshes: string[] };
	/** `sockets`: the D-size reference bodies and what each one is from outside. */
	const CASES: { file: string; lid: string; base: string; sockets: Record<string, DKind>; labels: LabelDef[] }[] = [
		{
			file: '/models/control-case.glb',
			lid: 'ControlLid',
			base: 'ControlBase',
			sockets: { REF_D_RCA_L: 'rca-white', REF_D_RCA_R: 'rca-red', REF_D_USB: 'usb', REF_D_RJ45_1: 'rj45', REF_D_RJ45_2: 'rj45', REF_D_RJ45_3: 'rj45' },
			labels: [
				{ key: 'mains', meshes: ['REF_IEC_Flange'] },
				{ key: 'audio', meshes: ['REF_D_RCA_L', 'REF_D_RCA_R'] },
				{ key: 'usb', meshes: ['REF_D_USB'] },
				{ key: 'eth', meshes: ['REF_D_RJ45_1', 'REF_D_RJ45_2', 'REF_D_RJ45_3'] }
			]
		},
		{
			file: '/models/power-case.glb',
			lid: 'PowerLid',
			base: 'PowerBase',
			sockets: { REF_XLR1: 'xlr', REF_XLR2: 'xlr', REF_XLR3: 'xlr', REF_XLR4: 'xlr', REF_RJ45: 'rj45' },
			labels: [
				{ key: 'mains', meshes: ['REF_IEC_Flange'] },
				{ key: 'eth', meshes: ['REF_RJ45'] },
				{ key: 'out', meshes: ['REF_XLR1', 'REF_XLR2', 'REF_XLR3', 'REF_XLR4'] }
			]
		}
	];

	// What each body is made of, by the start of its name; a body no rule names keeps the colour of the design.
	const LOOKS: [RegExp, { color?: number; metalness: number; roughness: number }][] = [
		[/^(Control|Power)Base$/, { color: 0x3a3d44, metalness: 0, roughness: 0.62 }],
		[/^(Control|Power)Lid$/, { color: 0x454951, metalness: 0, roughness: 0.62 }],
		[/^DinClip/, { color: 0xe4ee86, metalness: 0, roughness: 0.7 }],
		[/^REF_PSU/, { color: 0xc4c8cd, metalness: 1, roughness: 0.32 }],
		[/^REF_(Switch|Controller)/, { color: 0x1a1b1e, metalness: 0.7, roughness: 0.42 }],
		[/^REF_UCA/, { color: 0x9aa3ad, metalness: 0.6, roughness: 0.4 }],
		[/^REF_Rock_PCB/, { color: 0x0e5a2b, metalness: 0.1, roughness: 0.5 }],
		[/^REF_Rock_Ports/, { color: 0xb9bdc3, metalness: 1, roughness: 0.3 }],
		[/^REF_IEC/, { color: 0x141516, metalness: 0, roughness: 0.38 }],
		[/^REF_(D_|XLR|RJ45)/, { color: 0xaeb3ba, metalness: 1, roughness: 0.28 }],
		[/^PLUG_/, { color: 0x1b1c1e, metalness: 0, roughness: 0.5 }],
		[/^(WIRE|CABLE)_/, { metalness: 0, roughness: 0.38 }],
		[/^FUSE_/, { metalness: 0, roughness: 0.4 }]
	];

	/** The name on the hardware. */
	const BRAND = 'GlitterWare';

	let host: HTMLDivElement;
	let canvas: HTMLCanvasElement;
	let active = $state(0);
	let ready = $state(false);
	let failed = $state(false);
	let labels = $state<{ key: string; x: number; y: number; show: boolean }[]>([]);

	let select: (i: number) => void = () => {};
	function choose(i: number) {
		active = i;
		select(i);
	}

	onMount(() => {
		let stop = () => {};
		let started = false;
		const io = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting || started) return;
				started = true;
				io.disconnect();
				start()
					.then((s) => (stop = s))
					.catch(() => (failed = true));
			},
			{ rootMargin: '300px' }
		);
		io.observe(host);
		return () => {
			io.disconnect();
			stop();
		};
	});

	async function start(): Promise<() => void> {
		const THREE = await import('three');
		const [{ GLTFLoader }, { OrbitControls }, { RoomEnvironment }, { MeshoptDecoder }, parts] = await Promise.all([
			import('three/examples/jsm/loaders/GLTFLoader.js'),
			import('three/examples/jsm/controls/OrbitControls.js'),
			import('three/examples/jsm/environments/RoomEnvironment.js'),
			import('three/examples/jsm/libs/meshopt_decoder.module.js'),
			import('./caseParts.ts')
		]);
		const partMaterials = parts.partMaterials(THREE);

		const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
		renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
		renderer.toneMapping = THREE.ACESFilmicToneMapping;
		renderer.toneMappingExposure = 1.05;
		renderer.shadowMap.enabled = true;
		renderer.shadowMap.type = THREE.PCFShadowMap;

		const scene = new THREE.Scene();
		const pmrem = new THREE.PMREMGenerator(renderer);
		scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
		// The room only fills in and gives the metal something to mirror; the shape comes from the three lamps below.
		scene.environmentIntensity = 0.4;

		// Three lamps as in a product photograph. The key, warm, high and to the left of the first view, throws the
		// shadow. The fill, cool and weak, rides with the camera so that no side is ever left dark. The rim, from
		// behind and above, draws a bright line along the far edges and lifts the case off the page.
		const key = new THREE.DirectionalLight(0xfff1dc, 3.0);
		key.castShadow = true;
		key.shadow.mapSize.set(2048, 2048);
		key.shadow.radius = 6;
		key.shadow.bias = -0.0004;
		scene.add(key, key.target);
		const rim = new THREE.DirectionalLight(0xdfe9ff, 1.5);
		scene.add(rim);
		const accent = new THREE.DirectionalLight(0xe4ee86, 0.7);
		scene.add(accent);
		const fill = new THREE.DirectionalLight(0xbfd0ff, 0.75);

		const floor = new THREE.Mesh(new THREE.PlaneGeometry(4, 4), new THREE.ShadowMaterial({ opacity: 0.42 }));
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		scene.add(floor);

		const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 20);
		fill.position.set(0.5, 0.25, 0);
		camera.add(fill);
		scene.add(camera);
		const controls = new OrbitControls(camera, canvas);
		controls.enableDamping = true;
		controls.enableZoom = false;
		controls.enablePan = false;
		controls.minPolarAngle = 0.25;
		controls.maxPolarAngle = Math.PI / 2 - 0.05;
		const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
		controls.autoRotate = !still;
		controls.autoRotateSpeed = 0.7;
		controls.addEventListener('start', () => (controls.autoRotate = false));
		// A finger moving up or down scrolls the page; sideways it turns the case.
		canvas.style.touchAction = 'pan-y';

		type Loaded = {
			root: import('three').Group;
			anchors: { def: LabelDef; at: import('three').Vector3 }[];
			size: number;
			height: number;
		};
		// The word itself, drawn once into a texture.
		const BRAND_W = 1024;
		const BRAND_H = 160;
		const word = document.createElement('canvas');
		word.width = BRAND_W;
		word.height = BRAND_H;
		const wctx = word.getContext('2d')!;
		await document.fonts.load("700 120px 'Inter Variable'").catch(() => {});
		wctx.font = "700 120px 'Inter Variable', Inter, system-ui, sans-serif";
		wctx.textBaseline = 'middle';
		wctx.fillStyle = '#fff';
		wctx.letterSpacing = '-2px';
		// The mark first: five bars, the middle one tallest, as in the page's own logo.
		const barW = 15;
		const barGap = 9;
		[0.16, 0.42, 1, 0.42, 0.16].forEach((part, i) => {
			const bh = Math.max(barW, part * 112);
			wctx.globalAlpha = [0.45, 0.7, 1, 0.7, 0.45][i];
			wctx.beginPath();
			wctx.roundRect(i * (barW + barGap), (BRAND_H - bh) / 2, barW, bh, barW / 2);
			wctx.fill();
		});
		wctx.globalAlpha = 1;
		const textX = 5 * (barW + barGap) + 22;
		wctx.fillText(BRAND, textX, BRAND_H / 2 + 6, BRAND_W - textX);
		const wordTexture = new THREE.CanvasTexture(word);
		wordTexture.colorSpace = THREE.SRGBColorSpace;
		wordTexture.anisotropy = renderer.capabilities.getMaxAnisotropy();
		const brandMaterial = new THREE.MeshStandardMaterial({
			map: wordTexture,
			color: 0xdfe3e8,
			transparent: true,
			depthWrite: false,
			roughness: 0.45,
			metalness: 0,
			polygonOffset: true,
			polygonOffsetFactor: -2
		});
		const loaded: (Loaded | undefined)[] = [];
		const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);

		async function load(i: number): Promise<Loaded> {
			const c = CASES[i];
			const gltf = await loader.loadAsync(c.file);
			const root = gltf.scene;
			const byName = new Map<string, import('three').Object3D>();
			root.traverse((o) => {
				if (o.name) byName.set(o.name, o);
				const mesh = o as import('three').Mesh;
				if (!mesh.isMesh) return;
				mesh.castShadow = true;
				mesh.receiveShadow = true;
				const from = mesh.material as import('three').MeshStandardMaterial;
				const look = LOOKS.find(([re]) => re.test(o.name) || re.test(o.parent?.name ?? ''))?.[1];
				const material = new THREE.MeshStandardMaterial({
					color: look?.color ?? from.color,
					metalness: look?.metalness ?? 0,
					roughness: look?.roughness ?? 0.6
				});
				mesh.material = material;
			});
			dress(c, byName);
			// Stand the case on the floor, centred.
			const box = new THREE.Box3().setFromObject(root);
			const centre = box.getCenter(new THREE.Vector3());
			root.position.set(-centre.x, -box.min.y, -centre.z);
			root.updateMatrixWorld(true);
			const size = box.getSize(new THREE.Vector3());
			const anchors = c.labels.flatMap((def) => {
				const b = new THREE.Box3();
				for (const n of def.meshes) {
					const o = byName.get(n);
					if (o) b.expandByObject(o);
				}
				return b.isEmpty() ? [] : [{ def, at: b.getCenter(new THREE.Vector3()) }];
			});
			// The brand, as if pad-printed on the lid: along the socket wall, to be read from the first view.
			const brand = new THREE.Mesh(new THREE.PlaneGeometry(1, BRAND_H / BRAND_W), brandMaterial);
			const bw = size.x * 0.5;
			brand.scale.setScalar(bw);
			brand.rotation.set(-Math.PI / 2, 0, Math.PI);
			brand.position.set(-size.x * 0.5 + bw * 0.5 + size.x * 0.06, size.y + 0.00015, -size.z * 0.5 + size.z * 0.085);
			const whole = new THREE.Group();
			whole.add(root, brand);
			whole.visible = false;
			scene.add(whole);
			return { root: whole, anchors, size: Math.hypot(size.x, size.z), height: size.y };
		}

		// Puts the modelled sockets in front of the design's reference bodies. Works in the design's own
		// coordinates (the parent of the bodies: millimetres, z up), so nothing here knows how the file was turned.
		function dress(c: (typeof CASES)[number], byName: Map<string, import('three').Object3D>) {
			const base = byName.get(c.base);
			const cad = base?.parent;
			if (!base || !cad) return;
			cad.updateWorldMatrix(true, true);
			const toCad = cad.matrixWorld.clone().invert();
			const local = (o: import('three').Object3D) => new THREE.Box3().setFromObject(o).applyMatrix4(toCad);
			const hull = local(base);
			const mid = hull.getCenter(new THREE.Vector3());

			// A socket sits in a wall whose normal is the design's y; it faces away from the middle of the case.
			const place = (g: import('three').Group, x: number, z: number, out: 1 | -1) => {
				const y = out > 0 ? hull.max.y : hull.min.y;
				const basis = new THREE.Matrix4().makeBasis(new THREE.Vector3(-out, 0, 0), new THREE.Vector3(0, 0, 1), new THREE.Vector3(0, out, 0));
				g.quaternion.setFromRotationMatrix(basis);
				g.position.set(x, y, z);
				g.traverse((o) => {
					o.castShadow = true;
					o.receiveShadow = true;
				});
				cad.add(g);
			};

			for (const [name, kind] of Object.entries(c.sockets)) {
				const o = byName.get(name);
				if (!o) continue;
				const b = local(o);
				const at = b.getCenter(new THREE.Vector3());
				place(parts.dConnector(THREE, kind, partMaterials), at.x, at.z, at.y > mid.y ? 1 : -1);
			}

			parts.smoothWires(THREE, cad);

			const flange = byName.get('REF_IEC_Flange');
			const body = byName.get('REF_IEC_Body');
			if (flange && body) {
				const f = local(flange);
				const b = local(body);
				const fs = f.getSize(new THREE.Vector3());
				const bs = b.getSize(new THREE.Vector3());
				const at = f.getCenter(new THREE.Vector3());
				place(parts.mainsInlet(THREE, [fs.x, fs.z], [bs.x, bs.z, bs.y - fs.y * 0.2], partMaterials), at.x, at.z, at.y > mid.y ? 1 : -1);
				flange.visible = false;
				body.visible = false;
			}
		}

		let current: Loaded | undefined;

		function frame(l: Loaded) {
			// From the side of the sockets: their wall is the design's far end, which is -z here.
			const d = l.size * 1.6;
			controls.target.set(0, l.height * 0.1, 0);
			camera.position.set(d * 0.5, d * 0.42, -d * 0.76);
			// The key stands in front of the socket wall (-z), a little to the left and above.
			key.position.set(-l.size * 0.55, l.size * 0.8, -l.size * 1.4);
			key.target.position.set(0, 0, 0);
			const s = l.size * 0.9;
			Object.assign(key.shadow.camera, { left: -s, right: s, top: s, bottom: -s, near: 0.01, far: l.size * 5 });
			key.shadow.camera.updateProjectionMatrix();
			rim.position.set(l.size * 0.5, l.size * 1.0, l.size * 1.3);
			accent.position.set(l.size * 1.3, l.size * 0.25, l.size * 0.2);
			controls.update();
		}

		select = (i) => {
			const show = (l: Loaded) => {
				if (active !== i) return;
				if (current) current.root.visible = false;
				current = l;
				l.root.visible = true;
				labels = l.anchors.map((a) => ({ key: a.def.key, x: 0, y: 0, show: false }));
				frame(l);
				ready = true;
			};
			const have = loaded[i];
			if (have) show(have);
			else
				load(i)
					.then((l) => {
						loaded[i] = l;
						show(l);
					})
					.catch(() => (failed = true));
		};

		function resize() {
			const w = host.clientWidth;
			const h = host.clientHeight;
			if (!w || !h) return;
			renderer.setSize(w, h, false);
			camera.aspect = w / h;
			camera.updateProjectionMatrix();
		}
		const ro = new ResizeObserver(resize);
		ro.observe(host);
		resize();

		let visible = true;
		const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
		io.observe(host);

		const p = new THREE.Vector3();
		let raf = 0;
		function tick() {
			raf = requestAnimationFrame(tick);
			if (!visible || !current) return;
			controls.update();
			renderer.render(scene, camera);

			const w = host.clientWidth;
			const h = host.clientHeight;
			for (let i = 0; i < current.anchors.length; i++) {
				const a = current.anchors[i];
				p.copy(a.at).project(camera);
				const l = labels[i];
				if (!l) continue;
				l.x = Math.round((p.x * 0.5 + 0.5) * w);
				l.y = Math.round((-p.y * 0.5 + 0.5) * h);
				l.show = p.z < 1;
			}
		}
		select(active);
		tick();

		return () => {
			cancelAnimationFrame(raf);
			ro.disconnect();
			io.disconnect();
			controls.dispose();
			pmrem.dispose();
			renderer.dispose();
		};
	}
</script>

<div class="viewer">
	<div class="bar">
		<div class="tabs" role="tablist" aria-label={t.title}>
			{#each t.items as c, i (c.name)}
				<button type="button" role="tab" aria-selected={active === i} class:on={active === i} onclick={() => choose(i)}>{c.name}</button>
			{/each}
		</div>
	</div>

	<div class="scene" bind:this={host}>
		<canvas bind:this={canvas} aria-label={t.items[active].alt}></canvas>
		{#if ready}
			{#each labels as l (l.key)}
				<span class="label" class:show={l.show} style:left="{l.x}px" style:top="{l.y}px">
					{t.items[active].labels[l.key]}
				</span>
			{/each}
		{:else if failed}
			<p class="state">{t.failed}</p>
		{:else}
			<p class="state">{t.loading}</p>
		{/if}
	</div>

	<div class="foot">
		<p><strong>{t.items[active].name}.</strong> {t.items[active].text}</p>
		<p class="hint mono">{t.hint}</p>
	</div>
</div>

<style>
	.viewer {
		grid-column: 1 / -1;
	}
	.bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: 10px;
		padding: 0;
	}
	.tabs {
		display: inline-flex;
		gap: 6px;
	}
	.scene {
		position: relative;
		height: clamp(340px, 46vw, 560px);
	}
	canvas {
		display: block;
		width: 100%;
		height: 100%;
		cursor: grab;
	}
	canvas:active {
		cursor: grabbing;
	}
	.state {
		position: absolute;
		inset: 0;
		display: grid;
		place-items: center;
		color: var(--muted);
		font-size: 14px;
		pointer-events: none;
	}
	.label {
		position: absolute;
		transform: translate(-50%, calc(-100% - 12px));
		padding: 4px 10px;
		border: 1px solid color-mix(in srgb, var(--accent) 55%, transparent);
		border-radius: 999px;
		background: color-mix(in srgb, var(--bg) 82%, transparent);
		backdrop-filter: blur(6px);
		-webkit-backdrop-filter: blur(6px);
		color: var(--ink);
		font-size: 12.5px;
		line-height: 1.3;
		white-space: nowrap;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.25s var(--ease);
	}
	.label.show {
		opacity: 1;
	}
	.label::after {
		content: '';
		position: absolute;
		left: 50%;
		top: 100%;
		width: 1px;
		height: 12px;
		background: color-mix(in srgb, var(--accent) 70%, transparent);
	}
	.foot {
		display: grid;
		gap: 8px;
		padding: 0;
		max-width: 760px;
		color: var(--muted);
		font-size: 15.5px;
	}
	.foot strong {
		color: var(--ink);
	}
	.hint {
		font-size: 12px;
	}
	@media (max-width: 620px) {
		.label {
			font-size: 11px;
			padding: 3px 8px;
		}
	}
</style>
