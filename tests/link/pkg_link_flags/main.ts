// WP99 S11: `includeDirs` and `defines` are the flags of the package that names
// them. The root and `pkg_mul` each have a `scale.h` and a `SCALE`, and each C
// source sees its own. `libraryDirs` and `rpath` go to the link, where nothing here
// needs them: `node tests/run.js package-link` has the programs that do.
import { mul } from "pkg_mul"
import { add } from "./lib"

export const main = (): i32 => {
  console.log(add(2, 3))
  console.log(mul(6, 7))
  return 0
}
