// #174: two modules each declare a class `Base` with a constructor. A
// constructor is a symbol named after its class's, so the two collided until
// WP57 S3d qualified the private one: `%struct.main$.Base` here, while
// `./lib`'s exported `Base` keeps the bare name.
import { one } from "./lib";

class Base {
  x: i32 = 0;

  constructor(x: i32) {
    this.x = x;
  }
}

export const main = (): i32 => new Base(one()).x;
