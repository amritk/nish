// The fix deletes `<Node>` where inference gives the same type. `./a` keeps a
// private `Node` too, and that takes nothing from the fix.
import { label } from "./a"
import { Node } from "./b"

const same = <T>(x: T): T => x

export const main = (): i32 => {
  const node = new Node()
  console.log(label())
  const got = same<Node>(node)
  return got.value
}
