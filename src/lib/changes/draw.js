// @ts-nocheck: canvas sketches, carried over as they are.
// What moves on /changes: the strips in the hero, the read-out beside the headline and the ten small looks. Sketches
// written for the page, carried over from showengine's docs/changes-audit-2026-12.html; no code of the engine.

/** Starts the drawings inside `root`; the returned function ends them. */
export function draw(root) {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, $ = (s) => root.querySelector(s)
const D = Math.min(devicePixelRatio || 1, 2)
const BEAT = 60 / 128, now = () => performance.now() / 1000
const fract = (x) => x - Math.floor(x), hash = (x) => fract(Math.sin(x * 12.9898) * 43758.5453), clamp = (v) => Math.max(0, Math.min(1, v))
const rgb = (c, v) => { const g = (x) => Math.round(255 * Math.pow(clamp(x * v / 255 + .012), 1 / 1.6)); return `rgb(${g(c[0])},${g(c[1])},${g(c[2])})` }
const hsl = (h) => { const f = (n) => { const k = (n + h * 12) % 12; return 255 * (.55 - .45 * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }; return [f(0), f(8), f(4)] }
// the loop the hero plays: sixteen bars, 128 BPM
const PARTS = [['groove', 'kick-ripple', 'the kick runs: a band on every beat'], ['break', 'breath', 'the bass is gone: the room breathes'], ['build', 'riser', 'the break turned noisy: a build'], ['drop', 'gather', 'the bass is back: one flash, a new look']]
const at = (t) => { const b = (t / BEAT) % 64, p = Math.floor(b / 16); return { b, p, ph: b % 16 / 16, f: fract(b) } }

// the hero: six strips seen from the floor
const host = $('#stage'), glow = $('.glow'), crisp = $('.crisp'), g = crisp.getContext('2d'), gg = glow.getContext('2d'), hud = $('#hud'), N = 110
let w, h, pts = [], shown = -1, beatShown = -1
const lay = () => { const r = host.getBoundingClientRect(); w = r.width; h = r.height; crisp.width = w * D; crisp.height = h * D; glow.width = w / 3; glow.height = h / 3
  const f = Math.max(.48 * w, .6 * h), q = Math.min(f, .62 * w), hr = hud.getBoundingClientRect(), end = hr.top - r.top + hr.height * .45, hz = end + f * 1.2 / 5.8; pts = []
  for (let s = 0; s < 6; s++) for (let i = 0; i < N; i++) { const z = .8 + 5 * i / (N - 1); pts.push([w / 2 + q * (s - 2.5) * .7 / z, hz - f * 1.2 / z, Math.max(1, f * .0105 * (w < 720 ? 1.5 : 1) / z), s, i / (N - 1)]) } }
const ro = new ResizeObserver(lay); ro.observe(host); lay(); document.fonts?.ready.then(lay)
function light(s, u, m) {
  const mid = Math.abs(s - 2.5) / 2.5, pulse = Math.pow(1 - m.f, 2)
  if (m.p === 0) { const d = u - (m.f * 1.3 - mid * .15); return .05 + Math.exp(-d * d / .012) * (1 - m.f * .6) + .15 * pulse }
  if (m.p === 1) return .12 + .22 * (.5 + .5 * Math.sin(m.b * .39 + u * 3 + s * .5))
  if (m.p === 2) { const reach = clamp(m.ph * 1.1 + .08), e = 1 - u; return .04 + (e < reach ? 0 : 0) + (u < reach ? (.25 + .75 * pulse) * (.35 + .65 * m.ph) : 0) + (hash(s * 91 + Math.floor(u * 60) * 7 + Math.floor(m.b * 6) * 13) > 1 - .05 * m.ph ? .8 : 0) }
  const d = fract(u - m.b / 4 + s * .16); return .06 + (m.ph < .08 ? 1 - m.ph / .08 : 0) + Math.exp(-d * d / .02) * (.5 + .5 * pulse)
}
function hero(t) {
  const m = at(t), c = [[120, 235, 190], [130, 110, 255], [255, 190, 110], [255, 80, 170]][m.p]
  g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, w, h)
  for (const p of pts) { if (p[1] < -p[2] || p[0] < -p[2] || p[0] > w + p[2]) continue; const v = light(p[3], p[4], m), k = clamp(v - .8); g.fillStyle = rgb([c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k], v); g.beginPath(); g.arc(p[0], p[1], p[2], 0, 6.2832); g.fill() }
  gg.clearRect(0, 0, glow.width, glow.height); gg.drawImage(crisp, 0, 0, glow.width, glow.height)
  const b = Math.floor(m.b) % 4
  if (b !== beatShown) { beatShown = b; hud.querySelectorAll('.beats i').forEach((e, i) => e.classList.toggle('on', i === b)) }
  if (m.p !== shown) { shown = m.p; $('#sec').textContent = PARTS[m.p][0]; $('#sec').classList.toggle('hot', m.p === 3); $('#look').textContent = PARTS[m.p][1]; $('#why').textContent = PARTS[m.p][2]; hud.style.setProperty('--led', `rgb(${c})`) }
  $('#en').style.width = [70, 25, 30 + 50 * m.ph, 100][m.p] + '%'
}

// the new looks, each as an idea on sixteen strips: (x, y, beats) -> [light, hue]
const bump = (d, s) => Math.exp(-d * d / (s * s)), P = 16, Q = 11
const LOOKS = [
  ['Pendulum', 'One light a strip, swinging. A straight line bends into a wave and back.', (x, y, b) => [bump(y - (.5 + .42 * Math.cos(b * Math.PI / 4 - x * 2.5 * 6.28 * (.5 - .5 * Math.cos(b * 6.28 / 64)))), .09), .45 + x * .15]],
  ['Gather', 'Sixty lights land as a figure on the “one” and are torn apart again.', (x, y, b) => { const f = b % 4 / 4, k = Math.pow(Math.sin(f * Math.PI), 1.5), i = Math.round(x * 15) * 11 + Math.round(y * 10), r = Math.hypot(x - .5, (y - .5) * .8); return [bump(r - .3, .06) * (1 - k) + (hash(i + 3 + Math.floor(b / 4)) > .84 ? k * .8 : 0), .92] }],
  ['Spiral', 'The hypnotist’s disc, pushed on by every beat.', (x, y, b) => { const X = x - .5, Y = (y - .5) * .7, t = Math.floor(b) + 1 - Math.pow(1 - fract(b), 3); return [Math.pow(.5 + .5 * Math.sin(Math.atan2(Y, X) * 2 + Math.hypot(X, Y) * 22 - t * .8), 3), .75 + x * .1] }],
  ['Eclipse', 'A dark disc moves over a bright one, with a corona and a diamond ring.', (x, y, b) => { const s = .7 * Math.cos(b * 6.28 / 32), X = x - .5, Y = (y - .5) * .7, r = Math.hypot(X, Y), d = Math.hypot(X - s, Y); return [d < .22 ? (r > .22 && r < .3 ? .15 : 0) : (r < .24 ? 1 : .8 * Math.exp(-(r - .24) * 14)), .11] }],
  ['One strip', 'A single strip hands the light to its neighbour on every beat.', (x, y, b) => { const i = Math.round(x * 15), n = Math.floor(b), f = fract(b); return [i === n % 16 ? 1 : i === (n + 15) % 16 ? Math.pow(1 - f, 2) * .7 : 0, .33] }],
  ['Few strips', 'A quarter of the strips, others every bar.', (x, y, b) => { const i = Math.round(x * 15), n = Math.floor(b / 4); return [(i * 5 + n * 3) % 4 === 0 ? .35 + .65 * Math.pow(1 - fract(b), 2) : 0, .55] }],
  ['One colour', 'The whole room in one colour, a new one every eight bars.', (x, y, b) => [.55 + .12 * Math.sin(b * .4), fract(Math.floor(b / 32) * .27 + .02)]],
  ['Laser', 'Short bolts shoot through the strips on every beat, each strip its own. All of them on a drop.', (x, y, b) => { const i = Math.round(x * 15), n = Math.floor(b), f = fract(b), r = (k) => hash(i * 7.3 + n * 3.1 + k), d = .1 + .3 * r(1) + .25 + f * (1.2 + r(2)) - (1 - y); return [r(3) < .6 && d > 0 && d < .25 ? (1.2 - 3 * d) * Math.exp(-f / .35) : .02, .85 + .15 * r(4)] }],
  ['Curtain', 'Opens from the middle over four bars and closes again.', (x, y, b) => { const o = .5 - .5 * Math.cos(b * 6.28 / 32); return [Math.abs(x - .5) * 2 < o ? .7 + .3 * Math.pow(1 - fract(b), 2) : .04, .06] }],
  ['Equalizer', 'A bar on each strip from the bottom up. Bass left, treble right.', (x, y, b) => { const f = fract(b), hit = x < .3 ? Math.pow(1 - f, 1.5) : x < .65 ? .5 + .4 * Math.sin(b * 2 + x * 20) : Math.pow(1 - fract(b * 2 + .5), 2); return [1 - y < .12 + .75 * hit * (.7 + .3 * hash(Math.round(x * 15))) ? .9 : .03, .36 - .33 * (1 - y)] }],
]
const minis = LOOKS.map(([n, d, fn]) => { const li = document.createElement('li'); li.className = 'card'; const cv = document.createElement('canvas'); cv.width = 320; cv.height = 220; cv.setAttribute('aria-hidden', 'true'); const box = document.createElement('div'), hh = document.createElement('h3'), pp = document.createElement('p'); hh.textContent = n; pp.textContent = d; box.append(hh, pp); li.append(cv, box); $('#lookgrid').append(li); return [cv.getContext('2d'), fn] })
function mini(t) { const b = t / BEAT; for (const [c, fn] of minis) { c.clearRect(0, 0, 320, 220); for (let i = 0; i < P; i++) for (let j = 0; j < Q; j++) { const [v, hu] = fn(i / (P - 1), j / (Q - 1), b); c.fillStyle = rgb(hsl(fract(hu)), v); c.beginPath(); c.arc(20 + i * 18.6, 20 + j * 18, 4 + 2 * clamp(v), 0, 6.2832); c.fill() } } }

// one loop, about 30 frames a second, drawing only what is in view
let heroIn = true, looksIn = false, last = 0, frame = 0
const io = new IntersectionObserver((es) => { for (const e of es) if (e.target === host) heroIn = e.isIntersecting; else looksIn = e.isIntersecting })
io.observe(host); io.observe($('#lookgrid'))
const t0 = now() - 34 * BEAT, resize = () => { lay(); hero(43.2 * BEAT) }
hero(43.2 * BEAT); mini(5.2 * BEAT)
if (still) addEventListener('resize', resize)
else { const loop = (s) => { frame = requestAnimationFrame(loop); if (s - last < 30) return; last = s; const t = now() - t0; if (heroIn) hero(t); if (looksIn) mini(t) }; frame = requestAnimationFrame(loop) }
return () => { cancelAnimationFrame(frame); ro.disconnect(); io.disconnect(); removeEventListener('resize', resize) }
}
