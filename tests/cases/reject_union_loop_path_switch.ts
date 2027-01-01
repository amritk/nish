// A `switch` on a union's tag held by a path is followed: the only way out of the
// loop is the clause for `Kind.B`.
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
  while (true) {
    i--;
    switch (h.u.kind) {
      case Kind.B:
        break;
      default:
        h.u = make(i);
        continue;
    }
    break;
  }
  return h.u.kind === Kind.C;
};

export const main = (): void => {
  console.log(f(new H()));
};
