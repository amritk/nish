// The file named on the command, which the one it imports imports back:
// `util.ts` lists `base` among its functions and no host is offered `util.ts`,
// yet `base` is this file's export and keeps its name.
import { above } from "./util"

export const base = (n: i32): i32 => n & 255

export const main = (): i32 => {
  console.log(above(260))
  return 0
}
