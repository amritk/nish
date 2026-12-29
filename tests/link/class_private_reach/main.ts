// WP57 S3d: this module keeps a private `Node` and holds `./lib`'s exported one
// through `makeNode`. The exported class keeps its bare symbol, `%struct.Node`,
// and `new Node()` here is this module's own.
import { makeNode } from "./lib"

class Node {
  value: i32 = 5

  get(): i32 {
    return this.value * 2
  }
}

export const main = (): i32 => {
  const theirs = makeNode(30)
  const ours = new Node()
  console.log(`${theirs.first} ${theirs.get()} ${theirs.value} ${ours.get()} ${ours.value}`)
  return 0
}
