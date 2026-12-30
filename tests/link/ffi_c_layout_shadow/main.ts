// WP99 S6: a program's own `CPacked`, `CAligned`, `CSized`, `CAt` or `CBits`,
// declared or imported, is that program's type wherever the module names it.
import { CAt } from "./at.ts"
import { CSized, sizeOf } from "./sized.ts"

interface CPacked {
  tight: i32
}

class CAligned<T> {
  held: T
  constructor(held: T) {
    this.held = held
  }
}

enum CBits {
  Low = 1,
  High = 2,
}

class Box implements CPacked {
  tight: i32 = 7
}

const tightOf = (p: CPacked): i32 => p.tight
const heldOf = (a: CAligned<i32>): i32 => a.held
const bitsOf = (b: CBits): i32 => (b === CBits.High ? 1 : 0)
const measured = (s: CSized): i32 => sizeOf(s)
const placeOf = (a: CAt): i32 => a.line

export const main = (): i32 => {
  const box = new Box()
  console.log(tightOf(box))
  console.log(measured(new CSized(9)))
  console.log(heldOf(new CAligned<i32>(11)))
  console.log(bitsOf(CBits.High))
  console.log(placeOf(new CAt()))
  return 0
}
