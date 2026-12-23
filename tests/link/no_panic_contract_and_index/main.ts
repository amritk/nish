// Every call sits behind the comparison its callee opens with. That is all
// `need` may panic at, so its call is accepted. Three are still refused
// (NL2458): `needAt` also indexes, `needValue` is passed as a value in its own
// module, so its check is no caller contract, and `longer` is guarded on the
// fields it is given: only the call that copies them into locals is accepted.
import { longer, need, needAt, needValue } from "pkg_need"

class Box {
  w: i32
  h: i32

  constructor(w: i32, h: i32) {
    this.w = w
    this.h = h
  }
}

const ofFields = (b: Box): i32 => {
  if (b.w < 0 || b.h < 0) {
    return 0
  }
  return longer(b.w, b.h)
}

const ofLocals = (b: Box): i32 => {
  const w = b.w
  const h = b.h
  if (w < 0 || h < 0) {
    return 0
  }
  return longer(w, h)
}

export const main = (): i32 => {
  const xs: i32[] = [4, 5]
  const n = parseInt("1")
  if (n < 0) {
    return 1
  }
  const b = new Box(n, n)
  console.log(ofFields(b))
  console.log(ofLocals(b))
  console.log(need(n))
  console.log(needValue(n))
  return needAt(n, xs, n)
}
