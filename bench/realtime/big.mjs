// Builds big.ts, the scene the size of a real game's, and opens it for a row:
// scene.mjs's two functions, given the other scene, what its page loads it with
// and a reader of its counts.
import { buildScene, openScene } from "./scene.mjs"

/**
 * What `counts()` of big.ts has to print. The scene is budgeted at this size: a
 * frame that drew less would read as a quick one, so the scene compares each
 * frame it draws with the whole of it, and `short` is how many held less.
 */
const COUNTS =
  /^frames \d+ unready 0 short 0 draws 79 and 121 joints 306 written 600 meshes 480 largest 22500 vertices 750564 indices 1000494$/

/** The text, or a throw when a frame was not ready or held less than the whole scene. */
export const readCounts = (text) => {
  if (!COUNTS.test(text)) {
    throw new Error(`the scene did not draw all it holds: ${text}`)
  }
  return text.slice(text.indexOf("draws"))
}

/**
 * What the big scene's page loads the program with: main.mjs's `load`, which
 * also keeps the module in `window.instance`, for what the loader keeps back,
 * and when the page called the program's `start` in `window.started`, in
 * milliseconds from the navigation.
 */
const LOAD = `const { load: loadScene } = await import("./main.mjs")
const load = async (...given) => {
  const { instantiate } = WebAssembly
  WebAssembly.instantiate = async (...source) => {
    const made = await instantiate(...source)
    window.instance = made.instance ?? made
    return made
  }
  const game = await loadScene(...given).finally(() => {
    WebAssembly.instantiate = instantiate
  })
  return {
    ...game,
    start: () => {
      window.started = performance.now()
      return game.start()
    },
  }
}`

const BIG = { name: "big", load: LOAD }

/** `buildScene` for big.ts. */
export const buildBig = (candidate) => buildScene(candidate, BIG)

/** `openScene` for big.ts, whose `counts` answers the scene's own account of its last frame. */
export const openBig = (openPage, options) =>
  openScene(openPage, { ...options, scene: BIG, read: readCounts })
