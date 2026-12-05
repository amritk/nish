// WP67 S5: `tryFramebuffer` passes up the size check's own `Err`, which
// names `tryFramebuffer`, rather than building a second message beside it.
// The size check is where the failure starts, so it has no cause to keep;
// the text is the same as before, and this case pins it.
import { tryFramebuffer } from "nish/term-pixels"

export const main = (): i32 => {
  const r = tryFramebuffer(-1, 4)
  if (r.isOk()) {
    return 1
  }
  console.log(r.error)
  const big = tryFramebuffer(65536, 65536)
  if (big.isOk()) {
    return 2
  }
  console.log(big.error)
  return 0
}
