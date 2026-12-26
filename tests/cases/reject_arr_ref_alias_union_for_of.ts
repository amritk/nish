// A `for...of` over unions names what a slot of the array holds.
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
  const us: U[] = [make(1)];
  const u: U = us[0];
  const more: P = { a: 2 };
  for (const v of us) {
    if (u.kind === K.A && v.kind === K.A) {
      const r = u.ps[0];
      v.ps.push(more);
      return r.a;
    }
  }
  return 0;
};
