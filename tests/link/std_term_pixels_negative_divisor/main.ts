// `nish/term-pixels`: scaling by a divisor below 1 panics.
import { Framebuffer, scaleFramebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [0]
  const src = new Framebuffer(5, 3)
  const dst = new Framebuffer(0, 0)
  scaleFramebuffer(src, 2147483647, dst)
  console.log(`${dst.width}x${dst.height}`)
  scaleFramebuffer(src, hidden[0], dst)
  console.log(`${dst.width}x${dst.height}`)
  return 0
}
