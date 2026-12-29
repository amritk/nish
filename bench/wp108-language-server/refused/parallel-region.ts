// expect: NL2345 NL2351
// Workers may not make the regions the server would keep.
import { free, region } from "nish:region"
import { parallelMap } from "nish/threads"

class Doc {
  uses: i32 = 0
}

const parse = (n: i32): i32 => {
  const r = region(() => new Doc())
  free(r)
  return n
}

export const main = (): i32 => {
  const files: i32[] = [1, 2, 3]
  return parallelMap(files, parse).length - 3
}
