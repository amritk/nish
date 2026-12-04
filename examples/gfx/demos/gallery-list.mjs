// The demos the gfx gallery shows and how its cards state a module's size,
// shared by examples/gfx/demos/build.mjs, which builds the gallery, and
// tests/gfx-demos/check.mjs, which checks it (docs/wp89-gfx.md §20). Importing
// it runs nothing.

/**
 * The demos the gallery shows, in its order: each is web/<name>.ts, with the
 * title, line and card colour its card shows.
 */
export const DEMOS = [
  {
    name: "raymarch",
    title: "Raymarch",
    hue: "#3a2a5c",
    line: "A signed-distance scene marched per pixel in a fragment shader: soft shadows, ambient occlusion and fog. Drag or use the arrows to turn the view; the preset drops on its own when frames run slow.",
  },
  {
    name: "diorama",
    title: "Diorama",
    hue: "#5c3a2a",
    line: "A paper theatre of layered cards, lit and blurred with depth of field, then inked by a post-processing chain. Space pauses, the arrows move the camera, Tab changes the style.",
  },
  {
    name: "particles",
    title: "Particles",
    hue: "#1f4a5c",
    line: "Tens of thousands of particles stepped on the CPU in Nish and drawn as one instanced batch, with trails and a palette that drifts.",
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
]

/** `n` with a comma between each group of three digits, the same in every locale. */
export const grouped = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ",")

/** A module's size as the page states it and the build prints it. */
export const sizeText = (raw, gzip) => `${grouped(raw)} B · ${grouped(gzip)} B gzipped`
