// The page of tests/gfx/shadow-scene.ts's window of 1 sample with an sRGB
// view, drawn in Chromium by tests/gfx/checks/shadow.js.
import {
  runs,
  shadowCounts,
  shadowDraw,
  shadowPost,
  shadowSetup,
  shadowStart,
  shadowUnknown,
} from "./shadow-scene"

/** Picks the window and declares the app. */
export const start = (): i32 => {
  runs(1)
  return shadowStart()
}

/** Picks the same window with no depth. */
export const startFlat = (): i32 => {
  runs(3)
  return shadowStart()
}

/** What `runApp` answers for windows it does not know. */
export const unknown = (): string => shadowUnknown()

/** Declares the targets, the mesh and the shaders. */
export const setup = (): void => {
  shadowSetup()
}

/** Stages the sprites and counts the frame. */
export const draw = (alpha: f64): void => {
  shadowDraw(alpha)
}

/** Draws the frame into the window. */
export const post = (alpha: f64): void => {
  shadowPost(alpha)
}

/** The frames, unready and leftover. */
export const counts = (): string => shadowCounts()
