// WP101 S1's render divisor and scale pin in nish/gfx/scale, one line a
// case, which tests/gfx/checks/native-size.js checks. It reads no clock and
// opens no GPU: the divisor is held to 1 to 4, and a controller pinned at a
// scale of 1 is fed 120 frames far over budget and never drops.
// gfxPresentPixels refuses a buffer one pixel past the window the runner
// wrote, and a window of 0 (none written) bounds nothing.
import { GFX_FRAMEBUFFER_WINDOW, gfxPresentPixels } from "nish/gfx/framebuffer"
import { ScaleController, renderDivisor, setRenderDivisor } from "nish/gfx/scale"

const FULL: f64 = 1.0
// A frame time far over any budget.
const SLOW_MS: f64 = 250.0
const FRAMES: i32 = 120
const HZ: f64 = 60.0

export const main = (): i32 => {
  const unset = renderDivisor()
  const zero = setRenderDivisor(0)
  const two = setRenderDivisor(2)
  const held = renderDivisor()
  const nine = setRenderDivisor(9)
  console.log(`divisor unset ${unset} zero ${zero} two ${two} held ${held} nine ${nine}`)

  const pinned = new ScaleController(FULL, FULL, HZ)
  let low: f64 = pinned.scale
  for (let i: i32 = 0; i < FRAMES; i++) {
    const s = pinned.observe(SLOW_MS)
    if (s < low) {
      low = s
    }
  }
  console.log(`pinned low ${low} changes ${pinned.changes}`)

  const pixels = new Int32Array(5151)
  GFX_FRAMEBUFFER_WINDOW[0] = 100
  GFX_FRAMEBUFFER_WINDOW[1] = 50
  const fits = gfxPresentPixels(pixels, 100, 50)
  const wide = gfxPresentPixels(pixels, 101, 50)
  const tall = gfxPresentPixels(pixels, 100, 51)
  GFX_FRAMEBUFFER_WINDOW[0] = 0
  GFX_FRAMEBUFFER_WINDOW[1] = 0
  const open = gfxPresentPixels(pixels, 101, 51)
  console.log(`window fits ${fits} wide ${wide} tall ${tall} unset ${open}`)
  return 0
}
