// `./c` exports a generic `Box` and `./other` keeps a private one, so a message
// may name a file beside either. The method's own name, in the debug info, the
// checked source and the panic list, stays `Box<i32>.peek`
// (`tests/run.js class-private` reads all three).
import { Box } from "./c"
import { four } from "./other"

export const main = (): i32 => {
  const box = new Box<i32>(3)
  console.log(`${box.peek(0)} ${four()}`)
  return 0
}
