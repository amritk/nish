// The demos the gfx gallery shows and how its cards state a module's size,
// shared by examples/gfx/demos/build.mjs, which builds the gallery, and
// tests/gfx-demos/check.mjs, which checks it (docs/wp89-gfx.md §20). Importing
// it runs nothing.

/**
 * The demos the gallery shows, in its order: each is web/<name>.ts, with the
 * title, line and card colour its card shows. A `threads` demo runs
 * nish:parallel and is built `--threads`: on a cross-origin isolated page its
 * pieces run on a pool of workers, and its card says how many threads ran. A
 * `maxPixelRatio` above 0 caps the device pixel ratio the page backs that
 * demo's canvas at (a fill-rate-bound demo on a dense screen): the trails'
 * ten full-screen bloom and tone-map passes a frame are capped at 1.5. A
 * `fontLicense` is the served licence of the font the demo's module holds,
 * which its card links.
 */
export const DEMOS = [
  {
    name: "fluid",
    title: "Fluid",
    hue: "#3a3f47",
    line: "Stable fluids solved on the GPU in compute passes: white smoke advected, projected by 20 Jacobi steps and lit from its own density. Drag, or touch with any number of fingers, to stir it; left alone, it stirs itself.",
  },
  {
    name: "raytrace",
    title: "Ray tracer",
    hue: "#5c2a3a",
    line: "Glass, mirror and matte spheres traced on the CPU in bands of rows across wasm threads by nish:parallel, four pixels at a time with simd, and refined to a clean image while the camera rests. Drag to orbit, scroll or pinch to dolly. Add ?workers=N to pick the pool's size.",
    threads: true,
  },
  {
    name: "nave",
    title: "Nave",
    hue: "#4a3a5c",
    line: "A gothic nave raymarched in one fragment shader at the page's own size: repeated columns and pointed arches, a marble floor that reflects them, light shafts through tall windows, soft shadows and ambient occlusion. Drag or touch to orbit, the wheel or a pinch to zoom; let go and the camera glides on, then slowly orbits by itself. Slow frames lower the step counts, never the resolution.",
  },
  {
    name: "arena",
    title: "Arena",
    hue: "#4a1f5c",
    line: "A neon twin-stick shooter: a vector ship, enemies and shots drawn crisp at the canvas's size, glows that light the floor through alpha-blended light sprites, synth sound and a score and lives HUD. WASD and the mouse, a gamepad (which rumbles on a hit) or two on-screen touch sticks play it; left alone, a bot plays until you do.",
  },
  {
    name: "trails",
    title: "Trails",
    hue: "#123a5c",
    line: "A 3D arena where four runners each leave a wall of light behind them and the last one running takes the round. The scene is drawn in HDR with depth: a grid floor, then instanced blocks and trail walls read from storage buffers, fog into a gradient sky, then a five-level bloom and one ACES pass to the screen. A and D or the arrows, a gamepad, or a touch on either half of the screen turn a quarter; left alone, a bot runs until you do.",
    maxPixelRatio: 1.5,
  },
  {
    name: "courtyard",
    title: "Courtyard",
    hue: "#2a2440",
    line: "A stone courtyard at dusk: brick, tile and stone made from noise as it starts, each with its own bumps, lit by a low sun with one soft shadow map and by lamps that glow through bloom. Objects the camera cannot see are left out of its picture. It turns by itself; drag or touch to turn it, use the wheel or a pinch to move in, and click or tap a metal sphere to make it glow.",
  },
  {
    name: "ballpark",
    title: "Ballpark",
    hue: "#1f4a33",
    line: "A small ballpark at dusk made of nothing but code: it loads no model and no picture. The stands, the crowd, the slide and the trees are shapes built as it starts, the mown grass, the chalk, the wire fence and the signs are pictures it paints itself. Click, tap or press space to hit the ball over the fence, and the scoreboard is painted again with one more home run, up to 99.",
    fontLicense: "LICENSE-roboto.txt",
  },
]

/**
 * The attribute a card's button carries for its demo's `maxPixelRatio`, with
 * its leading space, or "" for a demo with no cap. gallery.mjs reads it when
 * the card starts its demo.
 */
export const capAttribute = ({ maxPixelRatio }) =>
  maxPixelRatio > 0 ? ` data-max-pixel-ratio="${maxPixelRatio}"` : ""

/** The size of a demo's screenshot (shoot.mjs), which its card's image keeps the shape of. */
export const SHOT = { width: 640, height: 360 }

/** `n` with a comma between each group of three digits, the same in every locale. */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")

/** A module's size as the page states it and the build prints it. */
export const sizeText = (raw, gzip) => `${grouped(raw)} B · ${grouped(gzip)} B gzipped`
