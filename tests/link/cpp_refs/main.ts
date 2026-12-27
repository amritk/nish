// WP99 S19: each wrapper calls the overload its name says, and a method that
// gives another object than its own says so instead of losing it.
import { newTree, pick_int_cref, pick_int_rref, text_const_char_ptr_cref, text_const_char_ptr_rref } from "./refs"

const useTree = (): Result<void, string> => {
  using tree = newTree(1).orReturn()
  tree.grow(2).orReturn()
  console.log(`grown ${tree.value().orReturn()}`)
  const child = tree.child()
  console.log(`child: ${child.isErr() ? child.error : "ok"}`)
  console.log(`it ran: ${tree.value().orReturn()}`)
  return Ok()
}

export const main = (): i32 => {
  console.log(`pick ${pick_int_cref(0).unwrapOr(-1)} ${pick_int_rref(0).unwrapOr(-1)}`)
  console.log(`text ${text_const_char_ptr_cref("a").unwrapOr(-1)} ${text_const_char_ptr_rref("a").unwrapOr(-1)}`)
  const used = useTree()
  return used.isErr() ? 1 : 0
}
