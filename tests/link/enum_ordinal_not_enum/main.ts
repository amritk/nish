// The instantiation is refused, though the generic it instantiates is another
// module's and names no type: a class is no enum.
import { place } from "./ordinals";

class Point {
  x: i32 = 0;
}

export const main = (): number => place(new Point());
