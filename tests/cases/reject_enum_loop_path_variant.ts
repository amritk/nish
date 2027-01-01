// A path through a field of a narrowed union is followed: the field has one type
// in every variant that has it.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}
interface Ca {
  readonly kind: Kind.A;
  h: H;
}
interface Cb {
  readonly kind: Kind.B;
  h: H;
}
interface Cc {
  readonly kind: Kind.C;
}
type U = Ca | Cb | Cc;

const make = (n: i32): U => {
  if (n === 0) {
    const a: Ca = { kind: Kind.A, h: new H() };
    return a;
  }
  if (n === 1) {
    const b: Cb = { kind: Kind.B, h: new H() };
    return b;
  }
  const c: Cc = { kind: Kind.C };
  return c;
};

const f = (u: U, n: i32): boolean => {
  if (u.kind !== Kind.A) {
    return false;
  }
  u.h.k = Kind.A;
  let i = 0;
  while (i < n) {
    u.h.k = Kind.B;
    u.h.k = Kind.C;
    i++;
  }
  return u.h.k === Kind.B;
};

export const main = (): void => {
  console.log(f(make(0), 2));
};
