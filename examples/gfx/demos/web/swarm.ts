// examples/gfx/demos/swarm.ts in a page (WP89 S19b): the swarm on riso, with
// the HUD on, for the gallery (examples/gfx/demos/build.mjs). The native entry
// reads its flags through cli.ts, whose argv and printing do not link for
// --profile wasm-host, so this entry wires swarm-run.ts to the hooks
// nish/page/gfx calls by name. It drops the flags: the count is SWARM_COUNT
// and the step four lanes at a time on every thread the page started
// (docs/wp89-gfx.md §21); a page that is not cross-origin isolated steps on
// its one thread and answers the same bits.
import { App, runApp } from "nish/gfx"
import { chainPost } from "../chain.ts"
import { demoDefaultStyle, demoHeight, demoReset, demoStart, demoWidth } from "../harness.ts"
import { hudSetup } from "../hud.ts"
import { SWARM_COUNT, swarmBegin, swarmFrame, swarmHud, swarmSetup, swarmTick } from "../swarm-run.ts"
import { SWARM_HZ } from "../swarm-sim.ts"

const WIDTH: i32 = 960
const HEIGHT: i32 = 540

/** Declares the chain's shaders and targets before the first frame. */
export const setup = (): void => {
  swarmSetup()
}

/**
 * Restyles the frame with the chain and presents it.
 *
 * @param alpha how far the clock is into the next step
 */
export const post = (alpha: f64): void => {
  chainPost(alpha)
}

/** A step: the input the harness and the HUD read, then the swarm's step. */
export const step = (): void => {
  swarmTick()
}

/**
 * A frame: the drawn boids, then the HUD as the overlay.
 *
 * @param alpha how far the clock is into the next step
 */
export const draw = (alpha: f64): void => {
  swarmFrame(alpha)
}

/**
 * Starts the demo in the page, which draws the frames itself.
 *
 * @returns what `runApp` answers, or 1 when the cut-out texture was refused
 */
export const start = (): i32 => {
  demoReset()
  if (swarmBegin(SWARM_COUNT, true, false, false) !== 0) {
    return 1
  }
  demoDefaultStyle("riso")
  hudSetup(true)
  swarmHud()
  const app = new App(draw)
  app.step = step
  app.setup = setup
  app.post = post
  app.title = "swarm"
  app.stepsPerSecond = SWARM_HZ
  demoStart(WIDTH, HEIGHT)
  app.width = toI32(demoWidth())
  app.height = toI32(demoHeight())
  return runApp(app)
}
