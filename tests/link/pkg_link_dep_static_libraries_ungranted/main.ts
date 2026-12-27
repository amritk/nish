// WP99 S11: `pkg_mul` asks for a `staticLibraries` entry the root package does not grant it,
// so the link is refused (NL3061); the source the root does grant is not enough.
import { mul } from "pkg_mul"

export const main = (): i32 => {
  console.log(mul(6, 7))
  return 0
}
