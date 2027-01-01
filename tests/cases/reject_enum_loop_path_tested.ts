// The path a loop's condition tests holds, after the loop, what made it false.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
  n: i32 = 0;
}

const next = (n: i32): Kind => (n === 1 ? Kind.B : Kind.A);

const f = (h: H): boolean => {
  let i = 0;
  h.k = Kind.C;
  while (h.k !== Kind.A) {
    i++;
    h.k = next(i);
  }
  return h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(new H()));
};
