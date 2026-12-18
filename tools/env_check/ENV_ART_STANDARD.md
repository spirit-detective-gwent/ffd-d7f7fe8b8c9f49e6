# Overworld art standard

Chapter 3 (Forested Mountain and Shrine Trail) and Chapter 4 (Expanded Shipyard and Kitsune Bay Harbor) ship as modular maps. The bar is a Triangle Strategy / Final Fantasy hand-drawn place: painted ground, terraces, canopy or water, mist, and props that read as real objects at Ryo's size. A flat rectangle is not a stand-in to replace later.

Run the gate before a map is merged:

```bash
python3 tools/env_check/env_check.py --chapter 3 --static
python3 tools/env_check/env_check.py --chapter 4 --render --json tools/env_check/out/ch4.json
python3 tools/env_check/test_env_check.py
```

`--static` checks the manifest, sprites, lanes, and reachability. `--render` adds the flat-region, palette, phone export, and frame-budget checks. The default with no mode flag is static. Exit 0 only when the FAIL count is 0. The last lines are always:

```text
PASS / WARN / FAIL: 12 / 1 / 0
VERDICT PASS
```

WARNs do not fail the run. `--json PATH` writes every row.

## Files

| Chapter | Map | What it is |
|---|---|---|
| 3 | `chapters/ch3_forest.js` | Trailhead Tea House, Cedar Switchbacks, Misty Bamboo Grove, Summit Great Shrine. A paved tōge road, foot-only shrine trails, a torii bike park. |
| 4 | `chapters/ch4_harbor.js` | Fish Market, Pier 4, Drydock, and the Tide-Gate breakwater. Each quadrant has a bike lane and a dock. The breakwater is reached by boat, not by a footpath. |

Any other file can be checked with `--map path`. JSON is accepted for fixtures. The shipping file is JS: `window.CH3_FOREST = { ... }`.

Ryo's overworld standing height is **74 px**. The default tile is **32 px**. One tile is already a wedge: his body is wider than 32 px, and a bike is wider than he is.

## Manifest

Paths are relative to the repo root and live under `assets/`. Layer art and prop sprites are PNG or WebP.

```js
// chapters/ch3_forest.js — one sector shown; the real map has four linked sectors
window.CH3_FOREST = {
  id: 'ch3_forest',
  chapter: 3,
  title: 'Forested Mountain and Shrine Trail',
  tile: 32,
  ryoHeight: 74,
  spawn: { sector: 'cedar_gate', x: 48, y: 210 },
  sectors: [
    {
      id: 'cedar_gate',
      name: 'Cedar Gate',
      biome: 'mountain_forest',
      description: 'The paved tōge climbs into cedar shade.',
      bounds: { x: 0, y: 0, w: 1280, h: 960 },
      layers: {
        ground: { art: 'assets/ch3/cedar_ground.webp' },
        elevation: { art: 'assets/ch3/cedar_terrace.webp' },
        canopy: { art: 'assets/ch3/cedar_canopy.webp' },
        atmosphere: { art: 'assets/ch3/cedar_mist.webp' },
        props: [
          {
            id: 'gate_torii', kind: 'torii', sprite: 'assets/ch3/torii.webp',
            x: 100, y: 40, w: 64, h: 130, solid: true, contactShadow: true,
          },
        ],
        colliders: [{ id: 'cliff', x: 0, y: 0, w: 1280, h: 48, solid: true }],
        transitions: [
          { id: 'to_switchback', to: 'switchback', x: 1240, y: 180, w: 40, h: 96, spawn: { x: 48, y: 210 } },
        ],
      },
      bikeLanes: [
        { id: 'toge_pass', kind: 'paved', name: 'Tōge', width: 96, points: [[40, 210], [1200, 210]] },
      ],
      bikeParkSpots: [
        { id: 'torii_park', kind: 'torii', name: 'Torii bike park', x: 180, y: 200, w: 48, h: 40 },
      ],
      paths: [
        { id: 'shrine_trail', kind: 'shrine', footOnly: true, width: 48, points: [[80, 210], [80, 640]] },
      ],
    },
  ],
};
```

Every sector needs `id`, `name`, `biome`, `bounds`, and `layers`. Layers need painted **ground**, **elevation**, and **atmosphere**, plus **canopy or water**, and lists for **props**, **colliders**, and **transitions**. A layer that is only a fill color fails.

Chapter 3 also declares `bikeLanes`, `bikeParkSpots`, and `paths` on every sector (an empty list is fine on a sector that does not have that route). Somewhere in the chapter there is a paved lane whose id, name, or kind contains `toge` / `tōge` / `touge`, a foot shrine trail, and a torii bike park.

Chapter 4 declares `bikeLanes`, `bikeParkSpots`, `boatDocks`, and `waterways` on every sector. Each quadrant has at least one bike lane and one boat dock. The chapter has at least one waterway. Harbor copy may say Kitsune Bay. That place name stays.

A transition's longer side is the opening and must be at least 48 px. It needs `spawn: {x, y}` in the destination. A one-way door sets `oneWay: true`.

## Props

World props (trees, boulders, torii, stone lanterns, bridges, guardrails, tea stalls, docks, bollards, boats, bikes, crates, vending machines) reference a real sprite. They are not `fillRect`, `arc`, or a `{shape: "rect", fill: "#..."}` object. An invisible collider with one of those kinds fails the same way: the cliff may be a collider, the tree may not.

- The file is under `assets/`, PNG or WebP, and is not a flat single-color fill.
- Longest side **over 1024 px fails**. Over 768 px warns. That cap is per prop, not per ground painting.
- On-map height stays in a human band versus Ryo at 74 px. A torii is about 1.6–3.8× him. A crate is about 0.25–1.2×. Past 8×, or under 0.08×, is an absurd FAIL. Slightly outside the band warns.
- Do not scale a tiny sprite up past 1.25× its pixel height (warn) or 2.5× (fail). Draw it at the size it will appear.
- Grounded props set `contactShadow: true`.
- Unwalkable props set `solid: true`. A bridge deck and a pier you can walk set `walkable: true` and keep `solid` off; their rails are separate colliders.

## Lanes, doors, reachability

| Route | Minimum free width |
|---|---|
| Foot path, shrine trail, doorway opening | 48 px |
| Paved bike road (tōge or coastal) | 96 px |
| Boat channel | 80 px |

Declared width under the minimum fails. A solid that pinches the free width down to one 32 px tile fails even when the declared width was legal: that is where Ryo or the bike gets wedged. Solid props also fail when they cover a transition, a bike-park spot, a boat dock, or a bridge deck (35% of that rect or more).

Spawn, every transition, every torii bike park, and every boat dock must contain a walkable cell the flood-fill can reach from spawn, including across sector links. The dock and the park are places he stands, so their rects stay clear of solids. The torii next to a park is solid; the park marker beside it is not.

## Render and the phone

`--render` reads `renders` on the manifest, or a preview harness.

```js
renders: {
  frameTimesMs: [12.4, 13.1],
  sectors: [
    { id: 'cedar_gate', overview: 'preview/cedar_gate.png', waterRects: [{ x: 0, y: 400, w: 1280, h: 200 }] },
  ],
}
```

The checker splits each overview into tiles and fails a large flat single-color region (about 8% of the frame, or a wide barren swath). Open water is exempt only when the pixels actually vary (waves or reflections). A flat blue rectangle is still a dead zone. Placeholder magenta (`#FF00FF`) and cyan (`#00FFFF`) blocks fail. A frame with no luminance change from the mist band to the ground warns for missing depth.

It writes `{id}_overview.png` and `{id}_phone_390x844.png` into `--out` (default `tools/env_check/out/<map id>/`).

A live harness is an HTML page served from the repo:

- `window.ENV_READY = true` when the sector canvases are drawn.
- `window.ENV_SECTORS = [{id: 'cedar_gate', canvas: 'sector'}]`.
- The checker opens it at **390×844, device scale factor 2**, samples `requestAnimationFrame` deltas, and screenshots the viewport.

Average frame time over **16.8 ms** fails. A locked 60 Hz refresh measures about 16.67 ms and still passes. A p95 over **33 ms** fails. A p95 over **22 ms** warns. Headless times are a gate, not a substitute for a real phone.

```bash
python3 tools/env_check/env_check.py --map chapters/ch3_forest.js --render --harness chapters/ch3_forest.preview.html --out tools/env_check/out/ch3
```

## Words on screen

Sector titles, names, labels, and descriptions do not say Fox Fire, Fox-Fire, Foxfire, or nine-tail. Kitsune Bay and the other Kitsune place names are not that phrase and stay.
