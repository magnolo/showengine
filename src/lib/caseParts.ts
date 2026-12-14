// The sockets in the walls of the cases, modelled for the 3D view. The CAD designs hold them as plain reference
// bodies (a cylinder for a D-size panel connector, a box for the mains inlet); these builders stand in front of
// those with what one sees from outside: flange, screws, insert, contacts.
//
// Every builder returns a group in millimetres with x to the right, y up and z out of the wall, its origin on
// the wall's outer surface at the centre of the socket.
import type * as TH from 'three';

type Three = typeof TH;
export type DKind = 'xlr' | 'rj45' | 'usb' | 'rca-white' | 'rca-red';

export function partMaterials(THREE: Three) {
	const std = (color: number, metalness: number, roughness: number) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
	return {
		nickel: std(0xb4b9c0, 1, 0.3),
		steel: std(0x6c7078, 1, 0.45),
		plastic: std(0x17181a, 0, 0.42),
		gloss: std(0x0d0d0e, 0, 0.18),
		hole: std(0x020203, 0, 1),
		gold: std(0xd9b45a, 1, 0.3),
		white: std(0xe6e6e2, 0, 0.5),
		red: std(0xc4201c, 0, 0.45),
		body: std(0x2a2b2e, 0, 0.6)
	};
}
export type PartMaterials = ReturnType<typeof partMaterials>;

function roundedRect(THREE: Three, w: number, h: number, r: number, cx = 0, cy = 0): TH.Shape {
	const s = new THREE.Shape();
	const x = cx - w / 2;
	const y = cy - h / 2;
	s.moveTo(x + r, y);
	s.lineTo(x + w - r, y);
	s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
	s.lineTo(x + w, y + h - r);
	s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
	s.lineTo(x + r, y + h);
	s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
	s.lineTo(x, y + r);
	s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5, false);
	return s;
}

function circlePath(THREE: Three, cx: number, cy: number, r: number): TH.Path {
	const p = new THREE.Path();
	p.absarc(cx, cy, r, 0, Math.PI * 2, true);
	return p;
}

function rectPath(THREE: Three, cx: number, cy: number, w: number, h: number): TH.Path {
	const p = new THREE.Path();
	p.moveTo(cx - w / 2, cy - h / 2);
	p.lineTo(cx - w / 2, cy + h / 2);
	p.lineTo(cx + w / 2, cy + h / 2);
	p.lineTo(cx + w / 2, cy - h / 2);
	p.closePath();
	return p;
}

function plate(THREE: Three, shape: TH.Shape, depth: number, material: TH.Material, z = 0, bevel = 0.3): TH.Mesh {
	const g = new THREE.ExtrudeGeometry(shape, {
		depth: depth - 2 * bevel,
		bevelEnabled: bevel > 0,
		bevelSize: bevel,
		bevelThickness: bevel,
		bevelSegments: 2,
		curveSegments: 20
	});
	const m = new THREE.Mesh(g, material);
	m.position.z = z + bevel;
	return m;
}

function box(THREE: Three, w: number, h: number, d: number, material: TH.Material, x: number, y: number, z: number): TH.Mesh {
	const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
	m.position.set(x, y, z + d / 2);
	return m;
}

/** A cylinder whose axis is z, standing on z. */
function disc(THREE: Three, r: number, d: number, material: TH.Material, x: number, y: number, z: number, segments = 40): TH.Mesh {
	const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, d, segments), material);
	m.rotation.x = Math.PI / 2;
	m.position.set(x, y, z + d / 2);
	return m;
}

/** A D-size panel connector as seen from outside: 26 × 31 mm flange, two screws, and the insert of its kind. */
export function dConnector(THREE: Three, kind: DKind, m: PartMaterials): TH.Group {
	const g = new THREE.Group();
	const flange = roundedRect(THREE, 26, 31, 3);
	flange.holes.push(circlePath(THREE, -9.5, 12, 1.7), circlePath(THREE, 9.5, -12, 1.7));
	g.add(plate(THREE, flange, 2, m.nickel));
	for (const [x, y] of [
		[-9.5, 12],
		[9.5, -12]
	]) {
		g.add(disc(THREE, 2.7, 1, m.steel, x, y, 1.6, 20));
		g.add(box(THREE, 3.6, 0.5, 0.1, m.hole, x, y, 2.6)); // the slot of the screw
	}
	g.add(disc(THREE, 11.6, 1.4, m.nickel, 0, 0, 2));
	const face = 3.5; // where the insert's front is
	g.add(disc(THREE, 10.4, face - 2, m.plastic, 0, 0, 2));
	const mark = 0.06; // how far a drawn-on detail stands off the face

	if (kind === 'xlr') {
		// A female XLR: three contacts and the latch above them.
		for (const [x, y] of [
			[-4.3, 2.4],
			[4.3, 2.4],
			[0, -4.8]
		]) {
			g.add(disc(THREE, 2.3, mark, m.gloss, x, y, face, 24));
			g.add(disc(THREE, 1.35, mark, m.hole, x, y, face + mark, 20));
		}
		g.add(box(THREE, 6.4, 2.6, mark, m.hole, 0, -9.2 + 1.3, face)); // the key
		g.add(box(THREE, 7.5, 3.4, 2.6, m.nickel, 0, 12.6, 2)); // PUSH
	} else if (kind === 'rj45') {
		g.add(box(THREE, 11.8, 7.4, mark, m.hole, 0, 1, face));
		g.add(box(THREE, 6.2, 2.2, mark, m.hole, 0, -3.6, face));
		g.add(box(THREE, 3.2, 1.4, mark, m.hole, 0, -5.2, face));
		for (let i = 0; i < 8; i++) g.add(box(THREE, 0.5, 2.4, mark, m.gold, -3.57 + i * 1.02, 3.1, face + mark));
		g.add(box(THREE, 7.5, 3.4, 2.6, m.nickel, 0, 12.6, 2));
	} else if (kind === 'usb') {
		// USB A: the shell, the tongue in its lower half, four contacts on the tongue.
		g.add(box(THREE, 13.6, 6, mark, m.nickel, 0, 0, face));
		g.add(box(THREE, 12.4, 4.8, mark, m.hole, 0, 0, face + mark));
		g.add(box(THREE, 11.2, 1.9, mark, m.white, 0, -1.1, face + 2 * mark));
		for (const [x, w] of [
			[-3.9, 1.1],
			[-1.2, 0.9],
			[1.2, 0.9],
			[3.9, 1.1]
		]) {
			g.add(box(THREE, w, 1.3, mark, m.gold, x, -0.9, face + 3 * mark));
		}
	} else {
		// RCA: a coloured ring, the sleeve, the hole for the pin.
		g.add(disc(THREE, 6.6, 0.8, kind === 'rca-red' ? m.red : m.white, 0, 0, face));
		g.add(disc(THREE, 4.15, 9, m.nickel, 0, 0, face));
		g.add(disc(THREE, 3.3, mark, m.hole, 0, 0, face + 9));
		g.add(disc(THREE, 1.9, 0.4, m.white, 0, 0, face + 9 - 0.3));
		g.add(disc(THREE, 0.9, mark, m.hole, 0, 0, face + 9 + 0.1));
	}
	return g;
}

/** The outline of a C14 inlet's opening: a rectangle with its two upper corners cut. */
function c14(THREE: Three, cx: number, cy: number, grow = 0): TH.Path {
	const w = 24 + 2 * grow;
	const h = 16.5 + 2 * grow;
	const cut = 4.2;
	const p = new THREE.Path();
	p.moveTo(cx - w / 2, cy - h / 2);
	p.lineTo(cx - w / 2, cy + h / 2 - cut);
	p.lineTo(cx - w / 2 + cut, cy + h / 2);
	p.lineTo(cx + w / 2 - cut, cy + h / 2);
	p.lineTo(cx + w / 2, cy + h / 2 - cut);
	p.lineTo(cx + w / 2, cy - h / 2);
	p.closePath();
	return p;
}

/**
 * A mains inlet module: a C14 inlet with its three blades in a recess, and a rocker switch beside it.
 * `flange` and `body` are the sizes of the design's reference bodies, [width, height] and [width, height, depth].
 */
export function mainsInlet(THREE: Three, flange: [number, number], body: [number, number, number], m: PartMaterials): TH.Group {
	const g = new THREE.Group();
	const inletX = -flange[0] * 0.2;
	const rockerX = flange[0] * 0.27;
	const recess = 15;

	const front = roundedRect(THREE, flange[0], flange[1], 3);
	front.holes.push(c14(THREE, inletX, 0), rectPath(THREE, rockerX, 0, 13.4, 20));
	for (const [x, y] of [
		[-flange[0] / 2 + 4.5, flange[1] / 2 - 4.5],
		[flange[0] / 2 - 4.5, -flange[1] / 2 + 4.5]
	]) {
		front.holes.push(circlePath(THREE, x, y, 1.7));
		g.add(disc(THREE, 2.7, 1, m.steel, x, y, 2.4, 20));
		g.add(box(THREE, 3.6, 0.5, 0.1, m.hole, x, y, 3.4));
	}
	g.add(plate(THREE, front, 3, m.plastic));

	// Behind the wall: the body, hollow where the plug goes, solid behind that.
	const shell = roundedRect(THREE, body[0], body[1], 1);
	shell.holes.push(c14(THREE, inletX, 0), rectPath(THREE, rockerX, 0, 13.4, 20));
	g.add(plate(THREE, shell, recess, m.body, -recess, 0));
	g.add(box(THREE, body[0], body[1], body[2] - recess, m.body, 0, 0, -body[2]));
	g.add(box(THREE, 24, 16.5, 0.1, m.gloss, inletX, 0, -recess)); // the floor of the recess

	// Earth above the middle, line and neutral below it.
	for (const [x, y] of [
		[0, 3.4],
		[-7, -2.6],
		[7, -2.6]
	]) {
		g.add(box(THREE, 2, 4, 10, m.nickel, inletX + x, y, -recess));
	}

	// The rocker, pressed in at the top.
	const rocker = new THREE.Group();
	rocker.add(box(THREE, 12.6, 19.2, 6, m.gloss, 0, 0, -3));
	rocker.add(box(THREE, 0.9, 3.6, 0.1, m.white, 0, 5.4, 3));
	rocker.add(disc(THREE, 1.7, 0.1, m.white, 0, -5.4, 3, 24));
	rocker.add(disc(THREE, 1.0, 0.1, m.gloss, 0, -5.4, 3.05, 24));
	rocker.position.set(rockerX, 0, 2.2);
	rocker.rotation.x = 0.16;
	g.add(rocker);
	g.add(box(THREE, 15.4, 22, 1.2, m.plastic, rockerX, 0, 2.6).translateZ(0)); // its frame, drawn behind the rocker
	return g;
}

/**
 * The wiring. The designs route a wire as a row of straight cylinders (WIRE_Mains_L_1, _2, …) that meet at sharp
 * corners. This finds the centre line of each cylinder, joins them in order, rounds the corners and draws one
 * tube along the result, in the wire's own material. The straight pieces are hidden.
 *
 * `cad` is the parent of the bodies; everything is worked out in its coordinates.
 */
export function smoothWires(THREE: Three, cad: TH.Object3D): void {
	cad.updateWorldMatrix(true, true);
	const toCad = cad.matrixWorld.clone().invert();
	const runs = new Map<string, { n: number; mesh: TH.Mesh }[]>();
	cad.traverse((o) => {
		const mesh = o as TH.Mesh;
		if (!mesh.isMesh) return;
		const name = mesh.name || mesh.parent?.name || '';
		const m = /^((?:WIRE|CABLE)_.+)_(\d+)$/.exec(name);
		if (!m) return;
		const list = runs.get(m[1]) ?? [];
		list.push({ n: Number(m[2]), mesh });
		runs.set(m[1], list);
	});

	const v = new THREE.Vector3();
	for (const list of runs.values()) {
		list.sort((a, b) => a.n - b.n);
		// Each piece: the two ends of its centre line, and its radius.
		const pieces = list.map(({ mesh }) => {
			const pos = mesh.geometry.getAttribute('position');
			const m = toCad.clone().multiply(mesh.matrixWorld);
			const pts: TH.Vector3[] = [];
			const mean = new THREE.Vector3();
			for (let i = 0; i < pos.count; i++) {
				const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(m);
				pts.push(p);
				mean.add(p);
			}
			mean.divideScalar(pts.length);
			// The direction the points spread along most: a few rounds of power iteration on their covariance.
			const dir = new THREE.Vector3(1, 0.7, 0.4).normalize();
			for (let k = 0; k < 12; k++) {
				const next = new THREE.Vector3();
				for (const p of pts) {
					v.copy(p).sub(mean);
					next.addScaledVector(v, v.dot(dir));
				}
				if (next.lengthSq() === 0) break;
				dir.copy(next.normalize());
			}
			let lo = Infinity;
			let hi = -Infinity;
			let r2 = 0;
			for (const p of pts) {
				v.copy(p).sub(mean);
				const along = v.dot(dir);
				lo = Math.min(lo, along);
				hi = Math.max(hi, along);
				r2 += v.lengthSq() - along * along;
			}
			return {
				a: mean.clone().addScaledVector(dir, lo),
				b: mean.clone().addScaledVector(dir, hi),
				radius: Math.sqrt(r2 / pts.length)
			};
		});
		if (pieces.length === 0) continue;

		// Turn each piece so that it starts where the one before it ended.
		if (pieces.length > 1) {
			const first = pieces[0];
			const second = pieces[1];
			const dA = Math.min(first.a.distanceTo(second.a), first.a.distanceTo(second.b));
			const dB = Math.min(first.b.distanceTo(second.a), first.b.distanceTo(second.b));
			if (dA < dB) [first.a, first.b] = [first.b, first.a];
		}
		for (let i = 1; i < pieces.length; i++) {
			const prev = pieces[i - 1];
			const cur = pieces[i];
			if (cur.b.distanceTo(prev.b) < cur.a.distanceTo(prev.b)) [cur.a, cur.b] = [cur.b, cur.a];
		}
		const corners: TH.Vector3[] = [pieces[0].a.clone()];
		for (let i = 1; i < pieces.length; i++) corners.push(pieces[i - 1].b.clone().add(pieces[i].a).multiplyScalar(0.5));
		corners.push(pieces[pieces.length - 1].b.clone());
		const radius = pieces.reduce((s, p) => s + p.radius, 0) / pieces.length;

		// Straight runs joined by curves that leave and enter along them; a thicker cable bends wider.
		const bend = Math.max(7, radius * 5);
		const path = new THREE.CurvePath<TH.Vector3>();
		let from = corners[0];
		for (let i = 1; i < corners.length - 1; i++) {
			const c = corners[i];
			const before = c.distanceTo(corners[i - 1]);
			const after = c.distanceTo(corners[i + 1]);
			const cut = Math.min(bend, before * 0.5, after * 0.5);
			const inPoint = c.clone().lerp(corners[i - 1], cut / before);
			const outPoint = c.clone().lerp(corners[i + 1], cut / after);
			if (from.distanceTo(inPoint) > 0.01) path.add(new THREE.LineCurve3(from, inPoint));
			path.add(new THREE.QuadraticBezierCurve3(inPoint, c, outPoint));
			from = outPoint;
		}
		path.add(new THREE.LineCurve3(from, corners[corners.length - 1]));

		const length = path.getLength();
		const tube = new THREE.Mesh(new THREE.TubeGeometry(path, Math.max(8, Math.ceil(length / 1.5)), radius, 12, false), list[0].mesh.material);
		tube.castShadow = true;
		tube.receiveShadow = true;
		cad.add(tube);
		for (const { mesh } of list) mesh.visible = false;
	}
}
