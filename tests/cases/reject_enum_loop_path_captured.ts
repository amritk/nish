// A callback in the loop that reads `h.n` does not stop `h.k` being followed,
// as in TypeScript, so `h.k === Kind.B` is refused after the loop.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
  n: i32 = 0;
}

const f = (h: H, xs: i32[], n: i32): boolean => {
  h.k = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = Kind.B;
    h.k = Kind.C;
    const ys = xs.map((x: i32): i32 => x + h.n);
    i += ys.length;
  }
  return h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H(), [1], 2));
};
