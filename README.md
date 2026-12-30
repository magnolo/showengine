# showengine-site

The presentation website for GlitterMachine (the [showengine](../showengine) repository), the autonomous audio-reactive LED show engine. One static
page, built with SvelteKit and served by Vercel.

## Work on it

Needs Node ≥ 22 and pnpm

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # types
pnpm build        # the Vercel output, in .vercel/output
pnpm preview      # the built site, locally
```

## Where things are

```
src/lib/site.ts          the name, and the links that are not set yet (domain, source, contact)
src/lib/content/         every word of the page: en.ts and de.ts, the same shape
src/lib/Page.svelte      the page: every section, and the language link
src/routes/              / is English, /de is German; hooks.server.ts sets <html lang>
src/routes/changes/      /changes, what changed in the engine; its text comes from showengine, see below
src/lib/Stage.svelte     the hero: six LED strips on a canvas, and the read-out beside the headline
src/lib/Backdrop.svelte  the background: a field of pixels with a ring on every kick
src/lib/sim/             what the hero plays: a synthetic 128 BPM loop (track.ts), six looks and their schedule
                         (looks.ts), the same loop as sound (audio.ts), and the clock both canvases read (clock.ts)
src/lib/CaseViewer.svelte the two cases as 3D objects (three.js, loaded when scrolled to)
src/lib/caseParts.ts     what the viewer adds to the CAD models: the sockets as seen from outside, the wires as tubes
static/models/           the cases, exported from the SolidCraft designs as GLB and compressed
src/lib/NightArc.svelte  the plan for a night, drawn from showengine's arcs/club-night.json
src/app.css              colours and type, carried over from the engine's own page
```

The hero is a sketch written for this page. It shares no code with the engine and says so on the page; keep that
line if the sketch changes. `?at=<bars>` holds it at one moment of the loop, for a screenshot (`?at=21.3`).

A text is changed in both `en.ts` and `de.ts`; the type of `de` is `en`'s, so a missing key fails `pnpm check`.

Every figure on the page comes from showengine's `README.md`, `docs/roadmap.md` or `docs/measurements.md`. When one
of them changes there, change it here; do not add a number that has no row there.

## The page of changes

`/changes` is showengine's `docs/changes-audit-2026-12.html`, in English only. Change it there, then run
`node tools/site-changes.mjs` there: it writes `content.html`, `changes.css` and `version.ts` in `src/lib/changes/`. The moving
sketches (`draw.js`) were carried over by hand. The page is public, so the tool leaves parts of the original out: do not
copy the file over by hand.

## The case models

`static/models/control-case.glb` and `power-case.glb` come from `control_case_v4_inline_300.sc` and
`power_case_v3_inline_300.sc`. After a design changes: export it as GLB, then

```bash
npx @gltf-transform/cli optimize in.glb static/models/control-case.glb \
  --compress meshopt --simplify true --simplify-error 0.0005 --join false --flatten false --instance false --palette false
```

The cases on the page have rounded corners that the designs do not: before each export the four upright outer
edges of base and lid get a 5 mm fillet and the top and bottom rims a 1.4 mm one, and the fillets are undone
afterwards, so the design files stay as they are.

The viewer finds bodies by name (`ControlBase`, `ControlLid`, `REF_D_RJ45_1`, `REF_IEC_Flange`, `WIRE_…_1`): the
lists at the top of `CaseViewer.svelte` say which reference body is which socket and which gets a label. The
sockets' faces and the mains inlet's switch are drawn by `caseParts.ts`, not taken from the design.

## Deploy

The site is prerendered (`src/routes/+layout.ts`) and uses `@sveltejs/adapter-vercel`. Import the repository in
Vercel, or run `vercel` in this directory; the framework preset "SvelteKit" needs no settings. Once the site has a
domain, set `url` in `src/lib/site.ts`.
