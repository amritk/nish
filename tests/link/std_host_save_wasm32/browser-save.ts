// What browser-game.ts and browser-gfx.ts share: one number, kept as the
// text of a save, and written from the page's call or from inside a step.
import { saveOpen, saveRead, saveWrite } from "nish/host/save"

// [0] the number the next step saves, or -1.
const WANTED = new Int32Array(1)

/** Opens the save, with nothing left for a step, and answers the number it holds, or -1 for none. */
export const openNumber = (name: string): i32 => {
  saveOpen(name)
  WANTED[0] = -1
  const text = saveRead()
  return text.length === 0 ? -1 : parseInt(text)
}

export const saveNumber = (n: i32): boolean => saveWrite(`${n}`)

/** Leaves `n` for the next step to save. */
export const leaveNumber = (n: i32): void => {
  WANTED[0] = n
}

/** A step: saves the number left for it. */
export const stepNumber = (): void => {
  if (WANTED[0] >= 0) {
    saveNumber(WANTED[0])
    WANTED[0] = -1
  }
}
