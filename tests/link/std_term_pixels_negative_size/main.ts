// `nish/term-pixels`: a framebuffer of negative size panics.
import { Framebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [-3]
  console.log(`${new Framebuffer(2, 3).pixels.length}`)
  console.log(`${new Framebuffer(2, hidden[0]).pixels.length}`)
  return 0
}
