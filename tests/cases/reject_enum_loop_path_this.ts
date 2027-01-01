// A path that starts at `this` is followed through a loop.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
  run(n: i32): boolean {
    this.k = Kind.A;
    let i = 0;
    while (i < n) {
      this.k = Kind.B;
      this.k = Kind.C;
      i++;
    }
    return this.k === Kind.B;
  }
}

export const main = (): void => {
  console.log(new H().run(2));
};
