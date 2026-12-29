// A bare `fs` is a package name; `nish:fs` exports the same function.
import { readFileSync } from "nish:fs"
export const main = (): i32 => readFileSync("decl-fs.ts").unwrapOr("").length
