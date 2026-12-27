// Two reads of one field that holds a union.
enum K {
  A = 1,
  B = 2,
}
interface P {
  a: i32;
}
interface A {
  readonly kind: K.A;
  ps: P[];
}
interface B {
  readonly kind: K.B;
  n: i32;
}
type U = A | B;
interface Holder {
  u: U;
}

const make = (n: i32): U => {
  if (n < 0) {
    const none: B = { kind: K.B, n: n };
    return none;
  }
  const ps: P[] = [{ a: n }];
  const some: A = { kind: K.A, ps: ps };
  return some;
};

export const main = (): i32 => {
  const h: Holder = { u: make(1) };
  const u: U = h.u;
  const v: U = h.u;
  const more: P = { a: 2 };
  if (u.kind === K.A && v.kind === K.A) {
    const r = u.ps[0];
    v.ps.push(more);
    return r.a;
  }
  return 0;
};
