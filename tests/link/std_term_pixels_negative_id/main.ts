// `nish/term-pixels`: a kitty image id below 1 panics; kitty reserves 0.
import { Framebuffer, tryFramebuffer, PixelBytes, PixelRect, kittyDelete, kittyFrame } from "nish/term-pixels"

export const main = (): i32 => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [0]
  const fb = tryFramebuffer(1, 1).unwrapOr(new Framebuffer())
  const rect = new PixelRect(0, 0, 1, 1, 1, 1, 1.0)
  const out = new PixelBytes(0)
  kittyFrame(fb, rect, 1, out)
  console.log(`${kittyDelete(1).length > 0 ? 1 : 0}`)
  kittyFrame(fb, rect, hidden[0], out)
  return 0
}
