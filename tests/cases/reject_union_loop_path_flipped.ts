// A union's tag held by a path is followed when a comparison has it on the
// right, as well as on the left.
enum Kind {
  A,
  B,
  C,
}

interface Ca {
  readonly kind: Kind.A;
}
interface Cb {
  readonly kind: Kind.B;
}
interface Cc {
  readonly kind: Kind.C;
}
type U = Ca | Cb | Cc;

const make = (n: i32): U => {
  if (n === 0) {
    const a: Ca = { kind: Kind.A };
    return a;
  }
  if (n === 1) {
    const b: Cb = { kind: Kind.B };
    return b;
  }
  const c: Cc = { kind: Kind.C };
  return c;
};

class H {
  u: U = make(2);
}

const f = (h: H): boolean => {
  let i = 3;
  while (Kind.A !== h.u.kind) {
    i--;
    h.u = make(i);
  }
  return Kind.B === h.u.kind;
};

export const main = (): void => {
  console.log(f(new H()));
};
