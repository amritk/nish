// A constructor parameter is in scope only in the constructor body: assign a
// field computed from it there.
const twice = (n: i32): i32 => n * 2;

class Sized {
  readonly n: i32;
  doubled: i32 = twice(n);

  constructor(n: i32) {
    this.n = n;
  }
}

export const main = (): i32 => new Sized(2).doubled;
