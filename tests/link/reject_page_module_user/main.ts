// NL3064: `nish/gfx/page` is the gfx page's own module, which only the standard
// library imports; a program presents its pixels through `nish/gfx`.
import { nishPageGfxPresent } from "nish/gfx/page"

export const main = (): number => {
  nishPageGfxPresent([0], 0, 1, 1, 1)
  return 0
}
