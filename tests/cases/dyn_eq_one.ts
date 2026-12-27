// WP60 S2 (§2.3): with one class in the program a `Dyn<Node>` is that class's
// own pointer, so `===` compares the two pointers with no pair to open.
import { Dyn } from "nish:dyn"

interface Node {
  value(): i32
}

class Leaf implements Node {
  n: i32
  constructor(n: i32) {
    this.n = n
  }
  value(): i32 {
    return this.n
  }
}

const same = (a: Dyn<Node>, b: Dyn<Node>): boolean => a === b
const differ = (a: Dyn<Node>, b: Dyn<Node>): boolean => a !== b

export const main = (): i32 => {
  const x = new Leaf(1)
  const y = new Leaf(1)
  console.log(`${same(x, x)} ${same(x, y)}`)
  console.log(`${differ(x, x)} ${differ(x, y)}`)
  return 0
}
