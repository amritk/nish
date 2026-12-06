// `nish/term-pixels`: scaling by a divisor below 1 panics.
import { Framebuffer, tryFramebuffer, scaleFramebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [0]
  const src = tryFramebuffer(5, 3).unwrapOr(new Framebuffer())
  const dst = new Framebuffer()
  scaleFramebuffer(src, 2147483647, dst)
  console.log(`${dst.pixelWidth()}x${dst.pixelHeight()}`)
  scaleFramebuffer(src, hidden[0], dst)
  console.log(`${dst.pixelWidth()}x${dst.pixelHeight()}`)
  return 0
}
