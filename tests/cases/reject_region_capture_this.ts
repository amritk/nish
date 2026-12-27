// NL2335: `this` belongs to the method the arrow is written in, so an arrow
// given to `enter` cannot read it, as it cannot read a local.
import { Region, enter, free, region } from "nish:region";

class Item {
  size: i32;
  constructor(size: i32) {
    this.size = size;
  }
}

class Scale {
  factor: i32 = 3;
  measure(r: Region<Item>): i32 {
    return enter(r, (root: Item): i32 => root.size * this.factor);
  }
}

export const main = (): i32 => {
  const r = region((): Item => new Item(2));
  const n = new Scale().measure(r);
  free(r);
  return n;
};
