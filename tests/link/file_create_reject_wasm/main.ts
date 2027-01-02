// A write handle is refused on wasm32, where the module behind it is.
import { fileCreate } from "nish:fs"

export const size = (): i32 => (fileCreate("out.txt").ok ? 1 : 0)
