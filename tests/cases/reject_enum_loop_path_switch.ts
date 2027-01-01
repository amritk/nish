// A `switch` on a path in a loop is followed: its clauses store only `Kind.A` and
// `Kind.C`, so `h.k` never holds `Kind.B` after the loop.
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
    switch (h.k) {
      case Kind.A:
        h.k = Kind.B;
        h.k = Kind.C;
        break;
      default:
        h.k = Kind.A;
        break;
    }
    i++;
  }
  return h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H(), 2));
};
