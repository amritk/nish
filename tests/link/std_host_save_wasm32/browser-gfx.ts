// The nish/gfx program tests/host-save/browser.mjs runs in a page: it opens
// its save in `start` and reads there what an earlier page left.
import { App, runApp } from "nish/gfx"
import { leaveNumber, savedNumber, saveNumber, stepNumber } from "./browser-save"
import { saveOpen, saveState } from "nish/host/save"

// [0] the number the save held when the page opened.
const FOUND = new Int32Array(1)

export const step = (): void => stepNumber()

export const draw = (alpha: f64): void => {}

export const start = (): i32 => {
  saveOpen("browser-gfx")
  FOUND[0] = savedNumber()
  const app = new App(draw)
  app.width = 16
  app.height = 16
  app.step = step
  return runApp(app)
}

/** The number an earlier page saved, or -1. */
export const found = (): i32 => FOUND[0]

export const state = (): i32 => saveState()

/** Saves `n` now, between two steps. */
export const put = (n: i32): boolean => saveNumber(n)

/** Leaves `n` for the next step to save. */
export const putInStep = (n: i32): void => leaveNumber(n)
