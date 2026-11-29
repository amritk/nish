// `nish/term-pixels`: a framebuffer of more pixels than an array holds panics
// rather than wrapping its area to a small array.
import { Framebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [65536]
  const fb = new Framebuffer(0, 65536)
  console.log(`${fb.pixels.length}`)
  fb.resize(hidden[0], 65536)
  console.log(`${fb.pixels.length}`)
  return 0
}
