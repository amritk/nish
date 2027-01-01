// A call that writes `h.k` drops nothing known of it, in a loop as outside one
// and as in TypeScript, so `h.k === Kind.B` is refused after the loop.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
  n: i32 = 0;
}

const reset = (h: H): void => {
  h.k = Kind.B;
};

const f = (h: H, n: i32): boolean => {
  h.k = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = Kind.B;
    h.k = Kind.C;
    reset(h);
    i++;
  }
  return h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H(), 2));
};
