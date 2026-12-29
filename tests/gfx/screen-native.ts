// tests/gfx/screen-app.ts's step in a window under Xvfb. It sets the window's
// insets as SDL's phone backends do and takes them away again, then prints the
// edges the game's steps read and whether the screen saver was on. With
// NISH_GFX_AWAKE=0 the game asks for no keepAwake.
import { App, runApp, stopApp } from "nish/gfx"
import { getenv } from "nish:process"
import { EDGE_LOG, EDGES_LOGGED, draw, step } from "./screen-app"

declare class SdlWindow {}
declare function SDL_GetWindowFromID(id: u32): SdlWindow | null
declare function SDL_SetWindowSafeAreaInsets(window: SdlWindow, left: i32, right: i32, top: i32, bottom: i32): void
declare function SDL_ScreenSaverEnabled(): boolean

/** SDL numbers a window among its other objects: the ids looked through for this program's one. */
const MAX_ID: i32 = 1000

/** [0] the steps run, [1] 1 when the last one found the screen saver on. */
const SEEN = new Int32Array(2)

/** Tells SDL what covers each edge of the window. */
const cover = (left: i32, right: i32, top: i32, bottom: i32): void => {
  for (let id: i32 = 1; id < MAX_ID; id++) {
    const w = SDL_GetWindowFromID(toU32(id))
    if (w !== null) {
      SDL_SetWindowSafeAreaInsets(w, left, right, top, bottom)
    }
  }
}

/** Covers the window's edges at one step and uncovers them at a later one. */
const play = (): void => {
  step()
  const n: i32 = SEEN[0]
  if (n < 0 || n > 12) {
    return
  }
  SEEN[0] = n + 1
  SEEN[1] = SDL_ScreenSaverEnabled() ? 1 : 0
  if (n === 2) {
    cover(47, 11, 5, 21)
  } else if (n === 6) {
    cover(0, 0, 0, 0)
  } else if (n === 12) {
    stopApp()
  }
}

/**
 * Plays the game and prints what it read.
 *
 * @returns runApp's status
 */
export const main = (): i32 => {
  const app = new App(draw)
  app.keepAwake = (getenv("NISH_GFX_AWAKE") ?? "") !== "0"
  app.landscape = true
  app.width = 200
  app.height = 100
  app.step = play
  const status = runApp(app)
  console.log(`saver ${SEEN[1]}`)
  for (let i: i32 = 0; i < EDGES_LOGGED[0] && i < 8; i++) {
    const row: i32 = 4 * i
    console.log(`edges ${EDGE_LOG[row]} ${EDGE_LOG[row + 1]} ${EDGE_LOG[row + 2]} ${EDGE_LOG[row + 3]}`)
  }
  return status
}
