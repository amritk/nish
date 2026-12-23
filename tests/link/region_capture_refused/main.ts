// NL2335 at each of the six calls of `nish:region` that take an arrow, one
// capture of a `const` each: all six name the same six calls. `free` is left
// out, because the element type of a region whose arrow is refused is not
// known (NL2301).
import { child, childWith, enter, enterWith, region, regionWith } from "nish:region"
import { size } from "./size"

class Item {
  size: i32
  constructor(size: i32) {
    this.size = size
  }
}

export const main = (): void => {
  const outer: i32 = size()
  const a = region((): Item => new Item(outer))
  const b = regionWith(1, (n: i32): Item => new Item(n + outer))
  const r = region((): Item => new Item(1))
  const c = enter(r, (root: Item): i32 => root.size + outer)
  const d = enterWith(r, 1, (root: Item, n: i32): i32 => root.size + n + outer)
  const e = enter(r, (root: Item): i32 => {
    const inner: i32 = root.size
    const f = child((): Item => new Item(inner))
    const g = childWith(1, (n: i32): Item => new Item(n + inner))
    return inner
  })
}
