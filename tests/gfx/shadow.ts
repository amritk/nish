// The page of tests/gfx/shadow-scene.ts's window of 4 samples, drawn in
// Chromium by tests/gfx/checks/shadow.js.
import {
  shadowCounts,
  shadowDraw,
  shadowPost,
  shadowSetup,
  shadowStart,
} from "./shadow-scene"

/** Declares the app. */
export const start = (): i32 => shadowStart()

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
