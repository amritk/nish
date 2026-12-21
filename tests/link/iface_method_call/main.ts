// A call on a plain `Shape` from another module is refused: the value names no
// class to run `area` on.
import { Shape } from "./shape";

export const run = (s: Shape): i32 => s.area();

export const main = (): void => {
  console.log("unreached");
};
