// NL3064: `nish/page/gfx` is the gfx page's own module, which only the standard
// library imports; a program presents its pixels through `nish/gfx`.
import { nishPageGfxPresent } from "nish/page/gfx"

export const main = (): number => {
  nishPageGfxPresent([0], 0, 1, 1, 1)
  return 0
}
