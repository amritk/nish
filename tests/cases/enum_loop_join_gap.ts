// The loop accept-gap (docs/LANGUAGE.md, "Accepted here, refused by `tsc`"):
// the loop pre-pass follows a local variable, or a path such as `h.k`, stored
// by a plain `x = v` statement whose `v` it can read before the body is
// checked, and whose name the loop does not declare again. In each shape below it cannot, so after the loop the variable holds
// every member the body wrote anywhere in it, or its whole declared type, each
// comparison compiles here, and each is TS2367 to `tsc`. The expected errors
// keep `tsc` quiet and fail once it accepts them; once a shape is followed,
// its function is refused here and moves to a `reject_` case.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

class G {
  readonly b: Kind.B = Kind.B;
  pick(): Kind.B {
    return Kind.B;
  }
}

const makeG = (): G => new G();

const keep = (k: Kind): Kind => k;

const elementFieldStore = (gs: G[], n: i32): boolean => {
  let j: Kind = Kind.A;
  let i = 0;
  while (i < n) {
    j = gs[0].b;
    i++;
  }
  // @ts-expect-error TS2367: `j` is `Kind.A | Kind.B`, a field read through an element is not read
  return j === Kind.C;
};

const elementMethodStore = (gs: G[], n: i32): boolean => {
  let j: Kind = Kind.A;
  let i = 0;
  while (i < n) {
    j = gs[0].pick();
    i++;
  }
  // @ts-expect-error TS2367: `j` is `Kind.A | Kind.B`, a method called through an element is not read
  return j === Kind.C;
};

const callResultStore = (n: i32): boolean => {
  let j: Kind = Kind.A;
  let i = 0;
  while (i < n) {
    j = makeG().b;
    i++;
  }
  // @ts-expect-error TS2367: `j` is `Kind.A | Kind.B`, a field read through a call's result is not read
  return j === Kind.C;
};

const loopReceiverStore = (n: i32): boolean => {
  let j: Kind = Kind.A;
  let i = 0;
  do {
    const g = new G();
    j = g.b;
    i++;
  } while (i < n);
  // @ts-expect-error TS2367: `j` is `Kind.B`, a field read through a receiver the loop declares is not read
  return j === Kind.A;
};

const swapStore = (n: i32): boolean => {
  let a: Kind = Kind.A;
  let b: Kind = Kind.B;
  let i = 0;
  while (i < n) {
    const t: Kind = a;
    a = b;
    b = t;
    i++;
  }
  // @ts-expect-error TS2367: `a` is `Kind.A | Kind.B`, a `const` the loop declares from a tracked variable is not read
  return a === Kind.C;
};

const selfTernaryStore = (n: i32): boolean => {
  let k: Kind = Kind.A;
  for (let i = 0; i < n; k = k === Kind.A ? Kind.B : k) {
    i++;
  }
  // @ts-expect-error TS2367: `k` is `Kind.A | Kind.B`, an arm that reads `k` where it holds no member is not read
  return k === Kind.C;
};

const bodyLetStore = (n: i32): boolean => {
  let j: Kind = Kind.A;
  let i = 0;
  while (i < n) {
    let t: Kind = Kind.B;
    j = t;
    t = Kind.B;
    keep(t);
    i++;
  }
  // @ts-expect-error TS2367: `j` is `Kind.A | Kind.B`, a `let` the loop declares is not read
  return j === Kind.C;
};

const nameUsedTwice = (h: H, n: i32): boolean => {
  h.k = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = Kind.B;
    h.k = Kind.C;
    if (i > 0) {
      const h = new H();
      keep(h.k);
    }
    i++;
  }
  // @ts-expect-error TS2367: `h.k` is `Kind.A | Kind.C`, a name the loop declares again is not followed
  return h.k === Kind.B;
};

const indexDeclaredInLoop = (hs: H[], n: i32): boolean => {
  hs[0].k = Kind.A;
  let i = 0;
  while (i < n) {
    const first = 0;
    hs[first].k = Kind.B;
    i++;
  }
  // @ts-expect-error TS2367: `hs[0].k` is `Kind.A | Kind.B`, a store through an index the loop declares is not followed
  return hs[0].k === Kind.C;
};

export const main = (): void => {
  console.log(elementFieldStore([new G()], 2));
  console.log(elementMethodStore([new G()], 2));
  console.log(callResultStore(2));
  console.log(loopReceiverStore(2));
  console.log(swapStore(2));
  console.log(selfTernaryStore(2));
  console.log(bodyLetStore(2));
  console.log(nameUsedTwice(new H(), 2));
  console.log(indexDeclaredInLoop([new H()], 2));
};
