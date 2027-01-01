// Builds big.ts, the scene the size of a real game's, and opens it for a row:
// scene.mjs's two functions, given the other scene and a reader of its counts.
import { buildScene, openScene } from "./scene.mjs"

/**
 * What `counts()` of big.ts has to print. The scene is budgeted at this size: a
 * frame that drew less would read as a quick one.
 */
const COUNTS =
  /^frames \d+ unready 0 draws 79 and 121 joints 306 written 600 meshes 480 largest 22500 vertices 750564 indices 1000494$/

/** The text, or a throw when a frame was not ready or held less than the whole scene. */
export const readCounts = (text) => {
  if (!COUNTS.test(text)) {
    throw new Error(`the scene did not draw all it holds: ${text}`)
  }
  return text.slice(text.indexOf("draws"))
}

/** `buildScene` for big.ts. */
export const buildBig = (candidate) => buildScene(candidate, "big")

/** `openScene` for big.ts, whose `counts` answers the scene's own account of its last frame. */
export const openBig = (openPage, options) =>
  openScene(openPage, { ...options, name: "big", read: readCounts })
