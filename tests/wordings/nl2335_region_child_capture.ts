// NL2335: an arrow given to `childWith` reads a local of the function it is
// written in; what each region call runs captures nothing.
import { childWith, enter, free, region } from "nish:region";
class Item {
  size: i32;
  constructor(size: i32) {
    this.size = size;
  }
}
export const main = (): i32 => {
  const r = region((): Item => new Item(1));
  const n = enter(r, (root: Item): i32 => {
    const extra: i32 = root.size + 1;
    const c = childWith(2, (size: i32): Item => new Item(size + extra));
    return extra;
  });
  free(r);
  return n;
};
