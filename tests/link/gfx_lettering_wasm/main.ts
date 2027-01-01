// The checks of `tests/link/gfx_lettering`, on wasm32.
import { checkLettering } from "../gfx_lettering/checks"

export const main = (): i32 => checkLettering()
