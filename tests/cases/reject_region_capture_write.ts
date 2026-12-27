// NL2335: an arrow given to `enter` assigns to a local of the function it is
// written in. The remedy is to answer the value and store it after the call.
import { enter, free, region } from "nish:region";

class Item {
  size: i32;
  constructor(size: i32) {
    this.size = size;
  }
}

export const main = (): i32 => {
  let total: i32 = 0;
  const r = region((): Item => new Item(2));
  enter(r, (root: Item): i32 => {
    total = root.size;
    return 0;
  });
  free(r);
  return total;
};
