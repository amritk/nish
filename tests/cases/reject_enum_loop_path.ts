// An enum held by a path is followed through a loop as a variable is: after the
// loop `h.k` holds `Kind.A` or `Kind.C`, never the `Kind.B` the body stores first.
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
  h.k = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = Kind.B;
    h.k = Kind.C;
    i++;
  }
  return h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H(), 2));
};
