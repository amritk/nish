// #174: two modules each declare a class `Base` with a constructor. A
// constructor is a symbol named after its class's, so the two collided until
// WP57 S3d qualified the private one: `%struct.main$.Base` here, while
// `./lib`'s exported `Base` keeps the bare name. 14 is each class's own
// constructor: 10 from `./lib`'s, which multiplies, and 4 from this one's.
import { ten } from "./lib";

class Base {
  x: i32 = 0;

  constructor(x: i32) {
    this.x = x;
  }
}

export const main = (): i32 => ten() + new Base(4).x;
