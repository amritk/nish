// WP67 S5: `tryFramebuffer` answers the size check's own error, naming
// itself, rather than wrapping `tryResize`'s text in a second string; kept
// as a cause, `errorChain` prints it as one link under the caller's.
import { tryFramebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  const r = tryFramebuffer(-1, 4)
  if (r.isOk()) {
    return 1
  }
  console.log(r.error)
  const e = new Error("no canvas", { cause: r.error })
  const lines = errorChain(e)
  for (let i = 0; i < lines.length; i++) {
    console.log(lines[i])
  }
  return 0
}
