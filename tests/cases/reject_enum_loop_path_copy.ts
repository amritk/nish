// A variable stored from a path holds what the path does at that point of the
// loop: `Kind.C`, not the `Kind.B` the body stores first.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
  n: i32 = 0;
}

const f = (h: H, n: i32): boolean => {
  let k: Kind = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = Kind.B;
    h.k = Kind.C;
    k = h.k;
    i++;
  }
  return k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H(), 2));
};
