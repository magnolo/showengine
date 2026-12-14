# showengine-site

The presentation website for [showengine](../showengine), the autonomous audio-reactive LED show engine. One static
page, built with SvelteKit and served by Vercel.

## Work on it

Needs Node ≥ 22 and pnpm.

```bash
pnpm install
pnpm dev          # http://localhost:5173
pnpm check        # types
pnpm build        # the Vercel output, in .vercel/output
pnpm preview      # the built site, locally
```

## Where things are

```
src/lib/site.ts          the name, the description, and the links that are not set yet (domain, source, contact)
src/routes/+page.svelte  the page: every section and its text
src/lib/Stage.svelte     the hero: six LED strips on a canvas, and the read-out beside the headline
src/lib/sim/             what the hero plays: a synthetic 128 BPM loop (track.ts), six looks and their schedule
                         (looks.ts), and the same loop as sound (audio.ts)
src/lib/NightArc.svelte  the plan for a night, drawn from showengine's arcs/club-night.json
src/app.css              colours and type, carried over from the engine's own page
```

The hero is a sketch written for this page. It shares no code with the engine and says so on the page; keep that
line if the sketch changes. `?at=<bars>` holds it at one moment of the loop, for a screenshot (`?at=21.3`).

Every figure on the page comes from showengine's `README.md`, `docs/roadmap.md` or `docs/measurements.md`. When one
of them changes there, change it here; do not add a number that has no row there.

## Deploy

The site is prerendered (`src/routes/+layout.ts`) and uses `@sveltejs/adapter-vercel`. Import the repository in
Vercel, or run `vercel` in this directory; the framework preset "SvelteKit" needs no settings. Once the site has a
domain, set `url` in `src/lib/site.ts`.
