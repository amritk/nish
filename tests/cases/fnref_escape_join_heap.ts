// WP93 S1: a call through a set that holds a member keeping `p` and one that
// does not is admitted when `p` is read out of a field or an element: the
// value is on the heap already, so the join has no stack place to take from
// it. The same call with a fresh `new P(i)` is NL2736
// (`reject_fnref_escape_join_heap_fresh`).
class P {
  x: i32 = 0
  constructor(x: i32) {
    this.x = x
  }
}

class Keep {
  last: P
  constructor() {
    this.last = new P(0)
  }
}

class Holder {
  p: P
  constructor(p: P) {
    this.p = p
  }
}

type Use = (p: P, k: Keep) => i32

const readX = (p: P, k: Keep): i32 => p.x
const keepIt = (p: P, k: Keep): i32 => {
  k.last = p
  return p.x
}

export const main = (): void => {
  const k = new Keep()
  const uses: Use[] = [readX, keepIt]
  const h = new Holder(new P(7))
  const ps: P[] = [new P(1), new P(2)]
  let sum = 0
  let i = 0
  while (i < 4) {
    sum = sum + uses[i % 2](h.p, k)
    sum = sum + uses[i % 2](ps[i % 2], k)
    i = i + 1
  }
  console.log(`${sum} ${k.last.x}`)
}
