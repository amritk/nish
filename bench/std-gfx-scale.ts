// What `nish/gfx/scale`'s resolution controller costs a frame: `n` frames of
// the calls `std/gfx.ts`'s frame loop makes (`side` of the scene's width and
// height, then `observe` of the frame's time), with a refresh rate taken from
// `gfxScaleRefreshHz` every 4096 frames as `gfxTakeRefresh` does. The frame
// time swings between under and over budget, so the scale drops and climbs
// rather than holding. It prints a sum (mod 2^32) over the sides it gave.
import { GFX_SCALE_FALLBACK_HZ, ScaleController, gfxScaleRefreshHz } from "nish/gfx/scale"
import { wrappingAdd } from "nish:unsafe"

export const main = (): i32 => {
  const n: i32 = 2000000 // bench:n
  const controller = new ScaleController(0.5, 1.0, GFX_SCALE_FALLBACK_HZ)
  let check: i32 = 0
  for (let i: i32 = 0; i < n; i++) {
    if ((i & 4095) === 0) {
      const millihz: u32 = (i & 8192) === 0 ? 60000 : 144000
      controller.setRefresh(gfxScaleRefreshHz(millihz))
    }
    check = wrappingAdd(wrappingAdd(check, controller.side(1920)), controller.side(1080))
    const phase: i32 = (i >> 9) & 3
    controller.observe(4.0 + toF64(phase) * 6.0 + toF64(i & 7) * 0.25)
  }
  console.log(`${check}`)
  return 0
}
