---
name: WP117 — models and pictures made in code
overview: A game on nish/gfx can build its whole look in code. It gets the missing shapes, folds many of them into one coloured mesh, moves things along curves at a steady speed, and paints its own textures and signs, with text in a real font.
roadmap: docs/wp111-realtime-3d-pages.md
priority: -9
issue: 4317
stages:
  - id: mpc-s1-solids
    title: WP117 S1 — more shapes, and many shapes in one mesh
    goal: Every shape a game needs that nish/gfx/shapes lacks, and a class that folds placed and coloured shapes into one mesh.
    verification: node tests/run.js gfx_solids && node tests/run.js gfx_merge && node tests/run.js gfx && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js --no-sidecars && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead
    issue: 4318
    todos:
      - id: mpc-s1-shapes
        content: Add std/gfx/solids.ts with the eight shapes of the table — see WP117 S1, The shapes
        status: pending
      - id: mpc-s1-merge
        content: Add std/gfx/merge.ts with GfxMerge, mergeShape and mergeAttributes — see WP117 S1, Many shapes in one mesh
        status: pending
      - id: mpc-s1-checks
        content: Add tests/link/gfx_solids*, tests/link/gfx_merge*, tests/gfx/checks/solids.js with its grid, and bench/std-gfx-models.ts — see WP117 S1, Checks
        status: pending
      - id: mpc-s1-guide
        content: Write docs/guide/using-nish/gfx-models.md, its route in scalar.config.json and its line in docs/guide/index.md
        status: pending
  - id: mpc-s2-curves
    title: WP117 S2 — curves, and shapes along them
    goal: A curve answers the place and direction at any distance along it, and a tube, a ribbon and a trough can follow one.
    verification: node tests/run.js gfx_curve && node tests/run.js gfx_sweep && node tests/run.js gfx && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js --no-sidecars && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead
    issue: 4319
    todos:
      - id: mpc-s2-curve
        content: Add std/gfx/curve.ts with GfxCurve, its four makers, curveAt and curveAlong — see WP117 S2, The curve
        status: pending
      - id: mpc-s2-sweep
        content: Add std/gfx/sweep.ts with tubeShape, ribbonShape and troughShape — see WP117 S2, Shapes along a curve
        status: pending
      - id: mpc-s2-checks
        content: Add tests/link/gfx_curve*, tests/link/gfx_sweep*, tests/gfx/checks/sweep.js with its grid, and curve rows in bench/std-gfx-models.ts — see WP117 S2, Checks
        status: pending
      - id: mpc-s2-guide
        content: Add the curves section to docs/guide/using-nish/gfx-models.md, with a ball that rides a curve at a steady speed
        status: pending
  - id: mpc-s3-drawing
    title: WP117 S3 — pictures painted in code
    goal: A program paints a picture with shapes, curves, gradients and erasing, the same natively and on a page, and hands it to an image.
    verification: node tests/run.js gfx_drawing && node tests/run.js gfx && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js --no-sidecars && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead
    issue: 4320
    todos:
      - id: mpc-s3-path
        content: Add std/gfx/drawing.ts with GfxDrawing, its path calls, fill and clip on top of Coverage — see WP117 S3, Filling
        status: pending
      - id: mpc-s3-stroke
        content: Add stroke to GfxDrawing with flat and round ends — see WP117 S3, Lines
        status: pending
      - id: mpc-s3-ink
        content: Add plain colour, linear and radial gradients and the three modes — see WP117 S3, Colour
        status: pending
      - id: mpc-s3-checks
        content: Add tests/link/gfx_drawing*, tests/gfx/checks/drawing.js with its grid, and bench/std-gfx-drawing.ts — see WP117 S3, Checks
        status: pending
      - id: mpc-s3-guide
        content: Write docs/guide/using-nish/gfx-drawing.md, its route in scalar.config.json and its line in docs/guide/index.md
        status: pending
  - id: mpc-s4-lettering
    title: WP117 S4 — signs and scoreboards in a real font
    goal: A painted picture takes text in any TrueType font, measured, placed and shrunk to fit, and can be repainted during play.
    verification: node tests/run.js gfx_lettering && node tests/run.js gfx && node tests/run.js instruction-coverage && node tests/run.js selfhost && WASI_SYSROOT=/usr node tests/run.js wasi && node tests/nish-cmp.js --no-sidecars && node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check && npm run check && npm run lint && npm run lint:dead
    issue: 4321
    todos:
      - id: mpc-s4-class
        content: Add std/gfx/lettering.ts with GfxLettering — see WP117 S4, The class
        status: pending
      - id: mpc-s4-redraw
        content: Check that a scoreboard repainted 300 times in a wasm build leaves the memory the size it was after the second — see WP117 S4, Repainting
        status: pending
      - id: mpc-s4-checks
        content: Add tests/link/gfx_lettering*, tests/gfx/checks/lettering.js with its grid, and text rows in bench/std-gfx-drawing.ts — see WP117 S4, Checks
        status: pending
      - id: mpc-s4-guide
        content: Add signs, scoreboards and getting a font into a page to docs/guide/using-nish/gfx-drawing.md
        status: pending
  - id: mpc-s5-ballpark
    title: WP117 S5 — the ballpark demo
    goal: A small ballpark in the demo gallery, made of nothing but code, that uses every piece of this plan and stays in the test suite.
    verification: node tests/run.js gfx && node tests/run.js gfx-demos && node examples/gfx/demos/build.mjs --check && node docs/check-links.mjs && npm run check && npm run lint && npm run lint:dead
    issue: 4322
    todos:
      - id: mpc-s5-scene
        content: Add examples/gfx/demos/ballpark.ts and its scene, picture, font and run files — see WP117 S5, The scene
        status: pending
      - id: mpc-s5-page
        content: Add examples/gfx/demos/web/ballpark.ts, its gallery entry and its still, and build demos/ — see WP117 S5, In the gallery
        status: pending
      - id: mpc-s5-checks
        content: Add tests/gfx/checks/ballpark.js with a native and a browser grid of one frame — see WP117 S5, Checks
        status: pending
      - id: mpc-s5-guide
        content: Point docs/guide/using-nish/gfx-games.md at the demo, the models page and the drawing page
        status: pending
---

## Context

`nish/gfx` draws lit 3D scenes with textures, and [WP114](wp114-big-3d-scenes.plan.md) lifts how much of a scene it takes. Everything in the scene still has to come from somewhere. A game that makes its look in code, with no model or picture files, needs parts that no open plan covers. They were found by reading one such browser game, a baseball game of five levels written on three.js:

| It uses | `nish/gfx` has today |
| --- | --- |
| capsules, spun profiles, lumpy balls, extruded and flat outlines, rings, open cylinders, parts of a torus | box, plane, sphere, cylinder with a `top` of 0 for a cone, whole torus |
| hundreds of small shapes folded into one mesh per material, each with a place and a colour | nothing |
| smooth curves, asked for the place at a distance every frame, and tubes, paths and half pipes along them | nothing |
| about 20 textures painted when a level loads: lines, curves, gradients, erasing, thousands of short strokes | `gfxImageWrite` takes any `u8[]`, and nothing in `nish/gfx` fills one |
| signs with text, and scoreboards repainted during play | `nish/font/ttf` reads outlines and `nish/font/raster` fills one glyph |

## Approach

- **Plain arrays in and out.** A new shape is a `GfxShape`, as in `nish/gfx/shapes`, and a painted picture is a `u8[]`, as `gfxImageWrite` takes. No runtime file, no page file and no new boundary function is needed.
- **One module for each job.** `nish/gfx/solids`, `nish/gfx/merge`, `nish/gfx/curve`, `nish/gfx/sweep`, `nish/gfx/drawing` and `nish/gfx/lettering`. A game that paints no text does not carry a font reader.
- **The painter is written in Nish** and not on the browser's canvas, so a picture is the same natively and on every page, and the checks can compare it.
- **The fill is the one `nish/font/raster` has.** It is exact, cannot panic and is already tested.
- **Two chains that do not wait for each other:** S1 then S2 for the models, S3 then S4 for the pictures. S5 uses all four.

```mermaid
flowchart LR
  S1[S1 shapes] --> S2[S2 curves] --> S5[S5 ballpark]
  S3[S3 painting] --> S4[S4 text] --> S5
```

### Rules for every stage

- Setup may allocate. A call that is meant for every frame says so in its doc comment and makes no array: `curveAt` and `curveAlong` in S2.
- **A `Float32Array` the caller owns goes to a function, never to a method.** A page keeps its matrices and places in module storage (`const PLACE = new Float32Array(16)`), which Nish lends to a function's parameter and refuses to a method's (NL2674, tried with the 0.76.0 seed on 2026-12-28). So it is `mergeShape(mesh, shape, PLACE, …)` and `curveAt(path, d, BALL, 0)`, as `mat4*` and `quat*` are functions. Such a function only indexes the array and reads its length.
- **Every class here can be kept between frames of a page.** `GfxMerge`, `GfxCurve`, `GfxDrawing` and `GfxLettering` hold numbers, strings, arrays and classes only, so root storage (`new Array<GfxCurve | null>(1)`) takes them. `Face` and `Coverage`, which two of them hold, are accepted there today (tried the same way). A `Map`, a `Set`, an interface a class implements or a handle in a field would break that. Each class's `tests/link` case keeps one in root storage and uses it on a later call, in its wasm32 half.
- Every module builds under `--deny-panics`. A size, count or number that is not usable answers as its doc comment says (an empty shape, `false`, or 0), and never stops the program.
- A shape follows the rules in the module comment of `std/gfx/shapes.ts`: y up, counterclockwise seen from outside, picture coordinates 0 to 1 with v downwards, a second column where a picture meets itself.
- Methods come from published descriptions, named in the module comment. Nothing is taken from three.js.
- A new grid is rendered and looked at as a picture before it is committed.
- A module named in a list that a check reads (`src/checker/std-modules.ts`, `std/README.md`, the benches) is added in the same PR.

**Shared (append-only):** `src/checker/std-modules.ts`, `std/README.md`, `scalar.config.json`, `docs/guide/index.md`, `docs/guide/using-nish/standard-library.md`, `docs/wp48-layout-survey.txt`, `tests/nish-cmp/**`, `tests/section-reads.json`, `tests/runner-costs.json`, `tests/shard-costs.json`, `tests/std-panics.json`, `tests/suite/gfx.js`, `tests/suite/bench.js`, `bench/run.mjs`, `bench/README.md`, `bench/instructions.json`, `bench/instructions-exempt.txt`, `scripts/old-idioms.txt`

**Generated:** `tests/self/goldens/checked/**`, `docs/reference/**`, `docs/site/break/**`, `examples/break-web/help.ts`, `demos/**`. Every stage that touches `src/` or `std/` regenerates all of them: `demos/manifest.json` holds a hash of `std/gfx/shapes.ts`, so S1 changes it with no demo touched.

`src/checker/std-modules.ts` keeps its names in one line, in order. S1 and S3 both add to it, so the one that merges second merges `main` and keeps both sets of names, as it does for the generated files.

**Run:** merges on its own · report as a file · deadline 14h

## WP117 S1 — more shapes, and many shapes in one mesh

**Owns:** `std/gfx/shapes.ts`, `std/gfx/solids.ts` (new), `std/gfx/merge.ts` (new), `tests/link/gfx_solids*/**` (new), `tests/link/gfx_merge*/**` (new), `tests/gfx/checks/solids.js` (new), `tests/gfx/solids*.ts` (new), `tests/gfx/grids/solids.txt` (new), `bench/std-gfx-models.*` (new), `docs/guide/using-nish/gfx-models.md` (new)

Starts at once. It edits `std/gfx/shapes.ts` only to mark the helpers it shares `@internal` and export them. The sentence there about the room meshes share belongs to WP114 S1 (#4147); whichever lands second keeps it.

### The shapes

All are in `std/gfx/solids.ts`, return a `GfxShape` with the attributes of `shapeAttributes`, and have their middle at 0, 0, 0 unless the table says otherwise.

| Call | What it makes |
| --- | --- |
| `openCylinderShape(top, bottom, height, around)` | the side of `cylinderShape` with no ends, seen from outside |
| `torusPartShape(radius, tube, around, along, angle)` | `angle` radians of `torusShape` from the +x axis, its two ends closed with flat discs |
| `capsuleShape(radius, height, around, down)` | a cylinder `height` high with half a ball on each end, so `height + 2 * radius` high in all; `down` rows in each half ball |
| `latheShape(profile, around)` | an outline spun about the y axis. `profile` is a `f64[]` of x, y pairs from the bottom up, x at least 0. A point given twice makes a sharp edge there |
| `ballShape(radius, detail, lumps, seed)` | a ball of 20 × 4^`detail` even triangles, `detail` 0 to 5. `lumps` from 0 to 1 moves each corner in or out by up to that share of the radius, the same way for the same `seed`. Normals point straight out from the middle |
| `extrudeShape(outline, depth)` | a flat outline given thickness along z. `outline` is x, y pairs |
| `flatShape(outline)` | the outline alone, in the x, y plane, facing +z |
| `ringShape(inner, outer, around)` | a flat ring lying as `planeShape` lies, facing up |

- **Outlines.** `extrudeShape` and `flatShape` take 3 to 256 points, either way round, that do not cross. They are cut into triangles by clipping ears (Meisters, 1975), which is quadratic in the points and is why the count is held to 256. An outline that crosses itself so that no ear is left gives an empty shape. There are no holes and no rounded edges.
- **Normals** are smooth round a curve and flat on an end, a face and the sides of an extruded outline.
- **Refusals.** A size that is not a number above 0, a count outside its range, an odd-length or too long array, or more than the 200,000 vertices `shapes.ts` allows gives an empty shape, which `gfxMesh` refuses with -1. An `angle` is held to 0 to 2π.

### Many shapes in one mesh

```ts
const wall = new GfxMerge()
mat4Translate(PLACE, 0, 1, -20)
mergeShape(wall, boxShape(12, 2, 0.2), PLACE, 0x2f6b3a, 0x3f8b4a, 6, 1) // darker at the foot; the picture 6 times across
IDS[1] = gfxMesh(wall.vertices(), wall.indices())
```

- `mergeShape(mesh, shape, place, low, high, across, down): boolean` puts a copy of a shape in the mesh. `place` is a 4 by 4 matrix as `nish/gfx/mat4` writes them. `low` and `high` are `0xRRGGBB`: the colour at the lowest and the highest point of the shape before it is placed, blended between by height. `across` and `down` multiply the picture coordinates.
- A vertex is 11 floats: place, normal, picture coordinates, then the colour as three floats of linear light. The blend by height is made in linear light too. `mergeAttributes(desc)` sets the stride of 44 and the four attributes, as `shapeAttributes` sets three.
- Normals go through the inverse transpose of the 3 by 3 part, so an uneven scale keeps them right. A place that mirrors turns the triangles round, so the outside stays outside.
- It answers `false` and adds nothing for an empty shape, a place that is not 16 finite numbers or has no inverse, or when the mesh would pass 65,536 vertices, the most one mesh can index. The program then sends the mesh it has, calls `clear()` and goes on. `vertexCount()` says how full it is.
- `gfxMesh` has limits of its own. Until WP114 S1 (#4147) lands, all meshes together hold 49,152 floats and 32,768 indices, so a check here folds a mesh that fits them, and the guide links the page that states the limits and does not repeat the numbers.
- `vertices(): Float32Array` and `indices(): Int32Array`, the types `gfxMesh` takes, make new arrays of exactly the right length. Room inside grows by doubling and is kept by `clear()`.

### Checks

- `tests/link/gfx_solids`, native and wasm32 as `gfx_shapes` has it: for each shape its counts, that every triangle faces outwards, that every normal has length 1, that closed shapes enclose the volume the formula gives within 2%, and each refusal.
- `tests/link/gfx_merge`: a scaled, a turned and a mirrored copy with known corners and normals, the colour at the foot, middle and top, the picture scale, and the refusal at the 65,537th vertex.
- `tests/gfx/checks/solids.js`, built as `shapes.js` is: one grid of all eight shapes and a folded mesh, drawn natively and in the browser, and a mutant that turns the triangles round.
- `bench/std-gfx-models.ts` reaches both modules, so `instruction-coverage` counts them.

## WP117 S2 — curves, and shapes along them

**Owns:** `std/gfx/curve.ts` (new), `std/gfx/sweep.ts` (new), `tests/link/gfx_curve*/**` (new), `tests/link/gfx_sweep*/**` (new), `tests/gfx/checks/sweep.js` (new), `tests/gfx/sweep*.ts` (new), `tests/gfx/grids/sweep.txt` (new), `bench/std-gfx-models.*`, `docs/guide/using-nish/gfx-models.md`

**Starts after** S1, whose shared helpers, bench and guide page it adds to.

### The curve

```ts
const path = curveThrough([0, 1, 0, 6, 9, -20, -4, 14, -60, 2, 0, -95], false)
// each frame
curveAt(path, speed * seconds, BALL, 0)      // x, y, z into BALL from element 0
curveAlong(path, speed * seconds, BALL, 3)   // the direction there, of length 1
```

| Maker | Curve |
| --- | --- |
| `curveLine(points)` | straight from point to point |
| `curveThrough(points, isClosed)` | a smooth curve through every point: centripetal Catmull-Rom (Barry and Goldman, 1988; Yuksel and others, 2011), which makes no loops between close points |
| `curveQuadratic(points)` | Bézier pieces of one control point: 3 points, then 2 more for each piece |
| `curveCubic(points)` | Bézier pieces of two control points: 4 points, then 3 more for each piece |

- `points` is a `f64[]` of x, y, z. A curve has 2 to 256 points. Anything else, or a number that is not finite, gives a curve of `length` 0, for which `curveAt` and `curveAlong` write zeros.
- `length` is how long it is. `curveAt` and `curveAlong` take a distance from 0 to `length`, not a share of the points, so a thing moved by `speed * seconds` keeps its speed. A distance outside is held to the ends, and on a closed curve it goes round.
- An `out` with no room for three numbers from the given element is left alone and the answer is `false`. Both calls allocate nothing.
- The maker measures each piece in 128 steps and keeps the running length. A call finds its step by halving, then goes the rest of the way in a straight share of the step.
- Points given twice in a row count once.
- `outline(count): f64[]` gives `count` evenly spaced x, y pairs, which is how a curved outline gets to `extrudeShape`, `flatShape` and `latheShape`.

### Shapes along a curve

| Call | What it makes |
| --- | --- |
| `tubeShape(curve, radius, along, around)` | a round tube, its ends closed with flat discs unless the curve is closed |
| `ribbonShape(curve, width, along)` | a flat strip, level from side to side, facing up |
| `troughShape(curve, radius, along, around)` | the lower half of a pipe, open at the top, seen from inside |

- `along` is the number of steps, evenly spaced by distance. Picture coordinates run 0 to 1 across, and along the curve.
- The ribbon and the trough keep their sides level: across is the direction crossed with straight up. Where the curve runs straight up or down there is no such side, and the one before is kept. A tube has no level side, so its rings are carried along with the least turn (Wang and others, "Computation of rotation minimizing frames", 2008).
- Sizes, counts and the 200,000 vertices are refused as in S1. A bend tighter than the radius folds the shape into itself; the guide says so.

### Checks

- `tests/link/gfx_curve`, native and wasm32: a straight line exactly; a quarter circle from the usual cubic whose length is within 0.1% of the arc's; 1,000 equal steps along an uneven curve that all cover a distance within 1% of one another; the ends; a closed curve past its end; each refusal.
- `tests/link/gfx_sweep`: triangles face outwards (inwards for the trough), a closed tube meets itself, a ribbon on a climbing bend stays level, and a curve that goes straight up does not flip.
- `tests/gfx/checks/sweep.js`: one grid of the three shapes, native and browser.
- The claim that `curveAt` and `curveAlong` allocate nothing is pinned as [`.claude/testing.md`](../testing.md) asks, by a check on the compiled functions.

## WP117 S3 — pictures painted in code

**Owns:** `std/font/raster.ts`, `docs/security/font.md`, `std/gfx/drawing.ts` (new), `tests/link/gfx_drawing*/**` (new), `tests/gfx/checks/drawing.js` (new), `tests/gfx/drawing*.ts` (new), `tests/gfx/grids/drawing.txt` (new), `bench/std-gfx-drawing.*` (new), `docs/guide/using-nish/gfx-drawing.md` (new)

Starts at once. It shares no file with S1 or S2 but the append-only lists.

```ts
const sign = new GfxDrawing(256, 128)
sign.clear(0xff1c3a5e)
sign.linear(0, 0, 0, 128) // from the top to the bottom
sign.stop(0, 0xffffd27a)
sign.stop(1, 0xffe0762f)
sign.begin()
sign.arc(128, 64, 40, 40, 0, 6.2832)
sign.fill()
gfxImageWrite(IDS[1], 0, sign.pixels)
```

`GfxDrawing(width, height)` holds a picture of 1 to 2,048 pixels a side in `pixels`, a `u8[]` of red, green, blue and alpha, rows from the top, with straight alpha: just what `gfxImageWrite` takes for a `GFX_FORMAT_RGBA8_SRGB` image. Another size gives a drawing of no pixels, which paints nothing and which `gfxImageWrite` refuses. Every painting call answers `true` when it painted, or had nothing to paint, and `false` when it refused. A colour is `0xAARRGGBB`, a `u32`, as in `nish/ui/display-list`. x goes right and y goes down, and a whole number is an edge between pixels.

### Filling

- **The path:** `begin()`, `moveTo`, `lineTo`, `quadTo(cx, cy, x, y)`, `cubicTo(cx, cy, dx, dy, x, y)`, `arc(x, y, across, down, from, to)` (an ellipse when the two radii differ; angles in radians, clockwise on the screen), `rect(x, y, width, height)` and `close()`. A curve becomes lines no more than a tenth of a pixel from it as it is added. A path has up to 65,536 points; past that the calls add nothing and the paint answers `false`.
- **`at(x, y, turn, across, down)`** places what is added next: scaled, then turned, then moved. It moves the points of a path and not the width of a stroke. `at(0, 0, 0, 1, 1)` undoes it.
- **The same bytes everywhere.** `Math.sin` is the C library's natively and fdlibm's on a page, so `arc`, `at` and round ends take `sinF64` and `cosF64` of `std/math.ts`, which are the same code on both.
- **`fill()`** covers the inside of the path with the current colour. It asks a `Coverage` of `nish/font/raster` how much of each pixel is inside, through its `@internal` `open`, `line` and `close`. Where two parts overlap, going round the same way they add, and going round opposite ways the inner one is a hole.
- **Only what is seen is covered.** The box is the path's box cut to the picture. `Coverage.line` holds a row's first and last column to its box but not the share it gives them, so a line that runs outside must be cut before it is handed over: parts above and below are dropped, and a part to the left or right becomes a line straight down that side, which keeps the inside inside.
- **Too much to paint.** `Coverage.line` refuses once its lines have crossed 1,048,576 pixels. `fill`, `stroke` and `clip` finish covering before they paint, so when it refuses they answer `false` and change nothing. The guide says to paint such a thing in parts.
- **`fillRect(x, y, width, height)`** paints an upright rectangle with no `Coverage`, with soft edges at fractions of a pixel. Under a turned `at` it goes through the path.
- **`clip()`** limits every later paint to the inside of the path. A second `clip()` narrows the first. `unclip()` ends it. It keeps one byte a pixel, made at the first `clip()`.

### Lines

`stroke(width, ends)` paints a line of `width` pixels along the path. `DRAWING_FLAT` ends it at its last point and gives corners a point, cut off where it would reach past four times half the width. `DRAWING_ROUND` rounds ends and corners. Each piece goes to one `Coverage` as an outline that runs the same way round, so a line that crosses itself is painted once. A width that is not above 0 answers `false`.

### Colour

- `color(argb)` paints one colour.
- `linear(x0, y0, x1, y1)` or `radial(x0, y0, radius0, x1, y1, radius1)` starts a gradient, and `stop(at, argb)` adds up to 8 colours in rising order of `at`, 0 to 1. Before the first and after the last the colour stays. A gradient is placed in picture pixels; `at` does not move it.
- A radial gradient runs from the first circle to the second, which may have different centres, for a highlight off the middle of a planet. The first has to lie inside the second or touch it; any other pair answers `false` and the colour stays as it was. A radius of 0 for the first is a point.
- `mode(DRAWING_OVER)` paints on top. `mode(DRAWING_ERASE)` takes away what is there by the alpha painted. `mode(DRAWING_INSIDE)` paints only where there is something already, and leaves its alpha.
- `clear(argb)` sets every pixel, whatever the mode and the clip.
- Colours blend as stored, not in linear light, which is what a browser canvas does and what an artist's numbers expect. A pixel erased to nothing keeps its colour, so its neighbours do not darken in the smaller copies of the image.

### What it costs

`nish/raster` stays as it is: it draws rectangles, discs and a pixel font straight into a frame of `0xRRGGBB` numbers, 60 times a second. `GfxDrawing` makes a picture with alpha, once or when something changes. The guide's first paragraph says which to take.

A fill touches its box and not the picture. The first fill as large as a 1,024 by 1,024 picture makes 8 MiB of room, which is kept. The guide says so, and that `clear` and `fillRect` need none.

### Checks

- `tests/link/gfx_drawing`, native and wasm32: rectangles at whole and half pixels, a disc whose summed alpha is within 0.5% of its area, a hole, a path that runs far outside on every side, a stroke that crosses itself, both ends, each mode against worked values, both gradients at their stops and middles, a radial one with two centres, two clips, each refusal.
- `tests/gfx/checks/drawing.js`: a grid of one painted picture on a plane, native and browser.
- `bench/std-gfx-drawing.ts`: 15,000 short strokes on a 1,024 by 1,024 picture and 90 radial gradients, which is a grass texture of the measured game, with an instruction count.
- `std/font/raster.ts` changes only if a share outside the box has to be handled there; its own tests stay as they are, and `docs/security/font.md`, which records that file, is updated in the same PR. With no change there, this stage leaves both alone.

## WP117 S4 — signs and scoreboards in a real font

**Owns:** `std/gfx/lettering.ts` (new), `tests/link/gfx_lettering*/**` (new), `tests/gfx/checks/lettering.js` (new), `tests/gfx/lettering*.ts` (new), `tests/gfx/grids/lettering.txt` (new), `bench/std-gfx-drawing.*`, `docs/guide/using-nish/gfx-drawing.md`, `tests/fonts/roboto-subset-base64.ts` (new), `tests/fonts/README.md`, `THIRD_PARTY_NOTICES.md`

**Starts after** S3, whose drawing, bench and guide page it adds to.

### The class

```ts
const words = new GfxLettering(new Face(font))
const size = words.sizeToFit("HOME TEAM", 64, 220)          // 64, or less if it is wider than 220
words.add(sign, "HOME TEAM", 128, 64 + words.drop(size), size, LETTERING_MIDDLE)
sign.fill()
```

- `add(drawing, text, x, y, size, side): boolean` adds the outlines of a line of text to the drawing's path, so the text can be filled, stroked, erased, clipped to or given a gradient like any path, and `at` places it. `y` is the line the letters stand on. `side` is `LETTERING_LEFT`, `LETTERING_MIDDLE` or `LETTERING_RIGHT`: what `x` is of the text.
- `width(text, size): f64` measures it. `sizeToFit(text, size, room): f64` is the largest size up to `size` at which it is no wider than `room`. `drop(size): f64` is how far below the middle of a line the letters stand, from the font's `ascent` and `descent`.
- Reading the text, the glyphs and the kerning is `TextLines` of `nish/ui/text`, so a text is as wide here as in `nish/ui`. It goes through the `@internal` `open`, `byte` and `close` as `nish/ui/display-list` does, which lets a line feed be handed over as a space without making a second string, then `fit` with one line and room for any text. The outline of each glyph is `Font.outline`.
- A size that is not above 0 or over 1,024, or a text whose outlines do not fit the path, answers `false` and adds nothing. A glyph the font cannot give is left out.
- `Font` and `Face` are the caller's. The guide shows both ways to get the bytes into a page: `nish/host/fetch`, and a base64 string read with `nish/base64`.

### Repainting

A 768 by 352 scoreboard with four lines of text is cleared, painted and handed to its image during play. `GfxLettering` and `GfxDrawing` keep their room, so repainting the same board does not grow the memory. The check runs a wasm build that repaints it 300 times with changing numbers and compares the memory's size after the second and the last. The guide says to repaint when a number changes, not every frame.

### Checks

- `tests/fonts/roboto-subset-base64.ts` is the font of `tests/fonts/roboto-subset.ttf` as a string, because a wasm32 build reads no file. S5 uses the same one. `tests/fonts/README.md` and the font's entry and table row in `THIRD_PARTY_NOTICES.md` name it, and a check compares it with the file.
- `tests/link/gfx_lettering` with that font, native and wasm32: widths equal to `TextLines`, the three sides, `sizeToFit` at, under and over the room, kerning, a letter with a hole, text as a clip and as an eraser, each refusal.
- `tests/gfx/checks/lettering.js`: a grid of one sign, native and browser.
- `bench/std-gfx-drawing.ts` gains the scoreboard repaint.

## WP117 S5 — the ballpark demo

**Owns:** `examples/gfx/demos/ballpark*.ts` (new), `examples/gfx/demos/web/ballpark.ts` (new), `examples/gfx/demos/web/shots/ballpark.jpg` (new), `examples/gfx/demos/web/_headers`, `examples/gfx/demos/build.mjs`, `examples/gfx/demos/gallery-list.mjs`, `tests/gfx-demos/**`, `tests/gfx/checks/ballpark.js` (new), `tests/gfx/grids/ballpark.txt` (new), `docs/guide/using-nish/gfx-games.md`, `docs/security/gfx.md`, `docs/wp89-gfx.md`, `THIRD_PARTY_NOTICES.md`

**Starts after** S2, S4, WP113 S8 (#4130), which owns the gallery files until it lands, and WP114 S1 (#4147) and S2 (#4148), whose mesh room and guide page it uses.

### The scene

A small ballpark at dusk, made only of code: no model and no picture file.

| Part | Uses |
| --- | --- |
| grass with mown stripes, dirt and chalk lines | S3: a painted texture with a clip, strokes and draw-only-inside |
| fence and wire | S1: `extrudeShape` and `boxShape` folded into one mesh; S3: a wire picture erased to clear |
| stands with a crowd of capsules, lamp posts, a round roof | S1: `capsuleShape`, `latheShape`, `openCylinderShape`, `torusPartShape`, `ballShape` for trees, folded by material |
| home plate and a ring on deck | S1: `flatShape`, `ringShape` |
| a slide, a path and a pipe behind the fence | S2: `troughShape`, `ribbonShape`, `tubeShape` |
| a sign on the fence and the scoreboard | S4: text shrunk to fit, erased wear, a gradient |
| the ball | S2: a curve ridden at a steady speed |

A tap, a click or the space key hits the ball. It flies along its curve over the fence, and when it lands the scoreboard is repainted with one more home run. The camera turns slowly. Lighting, shadow and bloom are the courtyard's, through `nish/gfx`.

The font is S4's `tests/fonts/roboto-subset-base64.ts`, so the native program and the page need no file. The page then hands the font to its visitors, under the Apache License 2.0, so `build.mjs` copies `tests/fonts/LICENSE-roboto` to `demos/LICENSE-roboto.txt`, the demo's card in the gallery links it, and the font's entry in `THIRD_PARTY_NOTICES.md` says that the demo carries it.

### In the gallery

`gallery-list.mjs`, `web/ballpark.ts`, `_headers` and the still follow the courtyard's, and `node examples/gfx/demos/build.mjs` writes `demos/`. The page works on a phone: touch, the page's own size, and it stays up when the tab comes back.

`docs/security/gfx.md` gets a short section for the demo beside the courtyard's: the flags it reads and what each refuses, its own shader, and that it loads no file. `docs/wp89-gfx.md` names the demo where it names the courtyard's.

### Checks

- `tests/gfx/checks/ballpark.js`: the frame at a fixed time as a grid, native and browser, both looked at as pictures; the same after one hit, when the scoreboard shows 1; and a mutant for the ball's distance and for the repaint, so that both are seen to matter.
- A check reads the scene's sources and fails when one of the six new modules is not used by the demo.
- `tests/gfx-demos` runs the page as it runs the courtyard.

## Decisions

- **Approved:** by the owner, 2026-12-28, against main @ b21815a263c956b050d07dbfd8c60f83870299e1
- **The parts to build** — all of the painting, with text in a real font, and not everything but the text. (Asked, 2026-12-28.)
- **The proof** — a small ballpark scene in the gallery that uses every new piece and stays in the test suite, and not a rebuilt level of the real game. (Asked, 2026-12-28.)
- **Assumed:** the painter covers what the measured game uses. It does not have dashes, blurs, shadows, patterns or drawing one picture into another.
- **Assumed:** a folded vertex keeps its colour as three floats and is 44 bytes. A smaller packing is WP114's "packed vertices", which it leaves out too.
- **Assumed:** the lumpy ball does not have to match the measured game corner for corner.

## Acceptance

1. A program makes a capsule, a spun profile, a lumpy ball, an extruded and a flat outline, a ring, an open cylinder and part of a torus with one call each, and each is lit from outside when drawn natively and on a page.
2. A program folds shapes with different places and colours into one mesh, draws it with one draw, and each shape shows its own colour, darker or lighter by height where asked.
3. A thing moved along a smooth curve by speed times time covers equal distances in equal times, within 1%.
4. A tube, a flat path and a half pipe can follow a curve.
5. A program paints a texture with filled and stroked shapes, curves, both kinds of gradient, erasing and draw-only-inside, and the bytes are the same natively and on a page.
6. A sign shows text in a TrueType font the program supplies, centred and shrunk to fit its width.
7. A scoreboard repainted 300 times during play leaves the module's memory the size it was.
8. The ballpark demo is in the gallery, opens on a phone-sized page, hits a ball on a tap and counts it on the scoreboard.
9. The guide has a page for models made in code and one for painted pictures, both reached from the games page.

## Out of scope

- Model files, picture files (PNG and JPEG on a page are WP113 S8) and font files with hinting.
- Holes and rounded edges in extruded outlines, and joining solids by cutting one with another.
- Moving the measured game to Nish.
- Collision shapes. The physics example of WP115 covers those.
- Any change to the draw limits, which WP114 S2 makes.

## Tests

Each stage names its own under **Checks**. The siblings to copy the layout from are `tests/link/gfx_shapes`, `tests/link/gfx_shapes_wasm`, `tests/gfx/checks/shapes.js`, `tests/gfx/shapes-native.ts` and, for S5, `tests/gfx/checks/courtyard.js`.

## Verification

```bash
node tests/run.js gfx && node tests/run.js gfx-demos && node tests/run.js selfhost
WASI_SYSROOT=/usr node tests/run.js wasi && node tests/run.js instruction-coverage
node scripts/gen-reference.mjs --check && node examples/gfx/demos/build.mjs --check && node examples/break-web/build.mjs --check
node tests/nish-cmp.js --no-sidecars && node docs/check-links.mjs && node scripts/security-scope.mjs
npm run check && npm run lint && npm run lint:dead
```

The `gfx` checks need a software GPU: `apt-get install mesa-vulkan-drivers libvulkan1`, and `bash scripts/fetch-gfx.sh`. Without them the checks skip, and a skip is not a pass.
