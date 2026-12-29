// NL2335: an arrow given to `region` calls a function parameter of the function
// it is written in, which cannot be handed in as an argument either.
import { free, region } from "nish:region";
class Item {
  size: i32;
  constructor(size: i32) {
    this.size = size;
  }
}
const make = (f: () => i32): void => {
  const r = region((): Item => new Item(f()));
  free(r);
};
const two = (): i32 => 2;
export const main = (): i32 => {
  make(two);
  return 0;
};
