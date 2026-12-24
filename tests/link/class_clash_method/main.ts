// #174, the method half: both modules' `Counter` declare `bump`. `./lib`'s is
// exported and keeps `@Counter.bump`; this one is private and clashes with it,
// so WP57 S3d qualifies it, methods and all: `@main$.Counter.bump`.
import { one } from "./lib";

class Counter {
  n: i32 = 0;

  bump(): i32 {
    this.n = this.n + 2;
    return this.n;
  }
}

export const main = (): i32 => new Counter().bump() + one();
