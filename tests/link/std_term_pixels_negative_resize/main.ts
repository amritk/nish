// `nish/term-pixels`: resizing a framebuffer to a negative size panics.
import { Framebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [-1]
  const fb = new Framebuffer(2, 2)
  fb.resize(3, 1)
  console.log(`${fb.pixels.length}`)
  fb.resize(hidden[0], 1)
  console.log(`${fb.pixels.length}`)
  return 0
}
