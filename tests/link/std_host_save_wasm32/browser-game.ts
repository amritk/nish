// The nish/host/game program tests/host-save/browser.mjs runs in a page: it
// opens its save in `init` and reads there what an earlier page left. Its
// frame stays black.
import { gameSetSize } from "nish/host/game"
import { leaveNumber, savedNumber, saveNumber, stepNumber } from "./browser-save"
import { saveOpen, saveState } from "nish/host/save"

// [0] the number the save held when the page opened.
const FOUND = new Int32Array(1)

export const init = (seed: i32): void => {
  gameSetSize(16, 16)
  saveOpen("browser-game")
  FOUND[0] = savedNumber()
}

export const step = (nowMs: f64): void => stepNumber()

export const draw = (alpha: f64, frameMs: f64): void => {}

/** The number an earlier page saved, or -1. */
export const found = (): i32 => FOUND[0]

export const state = (): i32 => saveState()

/** Saves `n` now, between two steps. */
export const put = (n: i32): boolean => saveNumber(n)

/** Leaves `n` for the next step to save. */
export const putInStep = (n: i32): void => leaveNumber(n)
