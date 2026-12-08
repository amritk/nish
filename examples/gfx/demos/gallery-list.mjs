// The demos the gfx gallery shows and how its cards state a module's size,
// shared by examples/gfx/demos/build.mjs, which builds the gallery, and
// tests/gfx-demos/check.mjs, which checks it (docs/wp89-gfx.md §20). Importing
// it runs nothing.

/**
 * The demos the gallery shows, in its order: each is web/<name>.ts, with the
 * title, line and card colour its card shows. A `threads` demo runs
 * nish:parallel and is built `--threads`: on a cross-origin isolated page its
 * pieces run on a pool of workers, and its card says how many threads ran.
 */
export const DEMOS = [
  {
    name: "raymarch",
    title: "Raymarch",
    hue: "#3a2a5c",
    line: "A signed-distance scene marched per pixel in a fragment shader: soft shadows, ambient occlusion and fog. Keys 1 to 4 pick a preset; drag or touch to turn the view, which eases back when let go. Tab changes the style, and the resolution drops on its own when frames run slow.",
  },
  {
    name: "diorama",
    title: "Diorama",
    hue: "#5c3a2a",
    line: "A paper theatre of layered cards, lit and blurred with depth of field, then inked by a post-processing chain. Space or a tap switches between the orbit and the side view; drag to turn the orbit, and in the side view the arrows (or a touch held at either side) walk the character. Tab changes the style. The resolution drops on its own when frames run slow.",
  },
  {
    name: "particles",
    title: "Particles",
    hue: "#1f4a5c",
    line: "Tens of thousands of particles stepped on the CPU in Nish and drawn as one instanced batch, with trails and a palette that drifts.",
  },
  {
    name: "shrine",
    title: "Shrine",
    hue: "#3a4a2a",
    line: "An overgrown cliff shrine at dusk, seen from a fixed isometric camera that leads toward the cursor. The set is a distance field lit by a cool moon, warm braziers and a staff-lantern; the wanderer, its dash trail, the golems and the flames are cards ranked on the GPU and depth tested against it. WASD or a click walks, Space dashes. The resolution drops on its own when frames run slow.",
  },
  {
    name: "sprites",
    title: "Sprites",
    hue: "#2a5c3a",
    line: "A small sprite game: an atlas, a camera and a fixed-step clock, the building blocks of nish/gfx/sprite.",
  },
  {
    name: "styles",
    title: "Styles",
    hue: "#5c2a4a",
    line: "One scene through every post-processing style the demos share: CRT, ink, pixel, bloom and more. Tab steps through them.",
  },
  {
    name: "swarm",
    title: "Swarm",
    hue: "#5c4a1f",
    line: "A flock of boids stepped in bands across wasm threads by nish:parallel, each band on a worker of the page's pool, and drawn as one instanced batch. Add ?workers=N to pick the pool's size.",
    threads: true,
  },
  {
    name: "terrain",
    title: "Terrain",
    hue: "#2a4a5c",
    line: "A heightfield eroded and shaded in rows split across wasm threads by nish:parallel, then lit and fogged on the GPU. Add ?workers=N to pick the pool's size.",
    threads: true,
  },
]

/** `n` with a comma between each group of three digits, the same in every locale. */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")

/** A module's size as the page states it and the build prints it. */
export const sizeText = (raw, gzip) => `${grouped(raw)} B · ${grouped(gzip)} B gzipped`
