// A path through an element is followed while its index holds one value.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
  n: i32 = 0;
}

const f = (hs: H[], at: i32, n: i32): boolean => {
  hs[at].k = Kind.A;
  let i = 0;
  while (i < n) {
    hs[at].k = Kind.B;
    hs[at].k = Kind.C;
    i++;
  }
  return hs[at].k === Kind.B;
};

export const main = (): void => {
  console.log(f([new H(), new H()], 1, 2));
};
