// A write inside an expression, or a compound one, stops the loop from following
// only the paths it reaches: `h.n += 1` leaves `h.k` followed.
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
  while (h.n < n) {
    h.k = Kind.B;
    h.k = Kind.C;
    h.n += 1;
  }
  return h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H(), 2));
};
