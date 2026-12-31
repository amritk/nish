// A union's tag held by a path, compared where `tsc` accepts it: a store of the
// union, or of what holds it, may leave any variant there.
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

class Box {
  h: H = new H();
}

const afterStore = (h: H, n: i32): boolean => {
  if (h.u.kind !== Kind.A) {
    let i = 0;
    while (i < n) {
      if (h.u.kind === Kind.A) {
        return true;
      }
      h.u = make(i);
      i++;
    }
  }
  return false;
};

const afterBreak = (h: H, n: i32): boolean => {
  let i = 0;
  while (h.u.kind !== Kind.A) {
    if (i === n) {
      break;
    }
    i++;
    h.u = make(i);
  }
  return h.u.kind === Kind.B;
};

const afterHolder = (b: Box, other: H): boolean => {
  while (b.h.u.kind !== Kind.B) {
    b.h = other;
    if (b.h.u.kind === Kind.A) {
      return true;
    }
  }
  return false;
};

export const main = (): void => {
  const other = new H();
  other.u = make(0);
  console.log(afterStore(new H(), 2));
  console.log(afterBreak(new H(), 1));
  console.log(afterHolder(new Box(), other));
};
