// A union's tag held by a path is followed through a loop: a store of the whole
// union opens it again, and the loop ends only once it is `Kind.A`.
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
  while (h.u.kind !== Kind.A) {
    i--;
    h.u = make(i);
  }
  return h.u.kind === Kind.B;
};

export const main = (): void => {
  console.log(f(new H()));
};
