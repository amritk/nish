// #193: this module and `./lib` each declare a class `Base`, with fields alone.
// The two were once one type id: `makeBase()`'s `Base` was accepted as this
// module's, and `b.c` read `./lib`'s object at this layout's offsets and
// printed 0. The pair is legal since WP57 S3d, so what refuses the program is
// the initializer, and the message says which module the other `Base` is from.
import { makeBase } from "./lib";

class Base {
  a: f64 = 1.5;
  b: string = "hi";
  c: i32 = 7;
}

export const main = (): i32 => {
  const b: Base = makeBase();
  console.log(b.c);
  return 0;
};
