// A plain `Shape` passed to `measure` makes `T` `Shape` itself, which names no
// class whose `area` the call could run.
import { Shape, measure } from "./shape";

export const run = (s: Shape): i32 => measure(s);

export const main = (): void => {
  console.log("unreached");
};
