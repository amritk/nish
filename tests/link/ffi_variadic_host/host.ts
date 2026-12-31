// WP99 S7: a page's host module is JavaScript, so its functions have no C `...`
// and no C format.
import type { i32 } from "nish"

export function note(level: i32, ...args: CVarArg[]): i32 {
  return level + args.length
}
export function log(level: i32, format: CFormat<"printf">): i32 {
  return level + format.length
}
