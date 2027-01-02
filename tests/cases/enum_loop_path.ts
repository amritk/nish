// Each write a loop makes to an enum's path, or to anything the path is read
// through, drops what the loop pass knew of it, so a comparison `tsc` accepts
// compiles: every one below may be true, and `main` passes values for which
// most are.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind;
  n: i32 = 0;
  constructor(k: Kind) {
    this.k = k;
  }
  move(other: H, n: i32): boolean {
    this.k = Kind.A;
    let i = 0;
    while (i < n) {
      if (this.k === Kind.C) {
        other.n = 7;
      }
      this.k = i === 0 ? Kind.C : Kind.B;
      i++;
    }
    return this.k === Kind.B;
  }
}

class Box {
  h: H;
  constructor(h: H) {
    this.h = h;
  }
}

const next = (n: i32): Kind => (n === 0 ? Kind.C : Kind.B);

const unknownStore = (h: H, n: i32): boolean => {
  h.k = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = next(i);
    i++;
  }
  return h.k === Kind.B;
};

const rootStore = (first: H, other: H, n: i32): boolean => {
  let h = first;
  h.k = Kind.A;
  let i = 0;
  while (i < n) {
    h.k = Kind.C;
    h = other;
    i++;
  }
  return h.k === Kind.B;
};

const middleStore = (b: Box, other: H, n: i32): boolean => {
  b.h.k = Kind.A;
  let i = 0;
  while (i < n) {
    b.h.k = Kind.C;
    b.h = other;
    i++;
  }
  return b.h.k === Kind.B;
};

const nestedStore = (b: Box, other: H, n: i32): boolean => {
  b.h.k = Kind.A;
  let i = 0;
  while (i < n) {
    for (let j = 0; j < 2; j++) {
      b.h = other;
    }
    i++;
  }
  return b.h.k === Kind.B;
};

const elementStore = (hs: H[], other: H, n: i32): boolean => {
  hs[0].k = Kind.A;
  let i = 0;
  while (i < n) {
    hs[0].k = Kind.C;
    hs[0] = other;
    i++;
  }
  return hs[0].k === Kind.B;
};

const indexStep = (hs: H[], n: i32): boolean => {
  let at = 0;
  hs[at].k = Kind.A;
  let i = 0;
  while (i < n) {
    hs[at].k = Kind.C;
    at++;
    i++;
  }
  return hs[at].k === Kind.B;
};

const shadowed = (h: H, other: H, n: i32): boolean => {
  h.k = Kind.B;
  let i = 0;
  while (i < n) {
    const h = other;
    h.k = Kind.C;
    i++;
  }
  return h.k === Kind.B;
};

const shadowedIndex = (hs: H[], at: i32): boolean => {
  while (true) {
    const at = 1;
    if (hs[at].k === Kind.A) {
      break;
    }
  }
  return hs[at].k === Kind.B;
};

const copied = (first: H, other: H, n: i32): boolean => {
  let h = first;
  let k: Kind = Kind.A;
  h.k = Kind.C;
  let i = 0;
  while (i < n) {
    k = h.k;
    h = other;
    i++;
  }
  return k === Kind.B;
};

export const main = (): void => {
  console.log(new H(Kind.A).move(new H(Kind.A), 2));
  console.log(unknownStore(new H(Kind.A), 2));
  console.log(rootStore(new H(Kind.A), new H(Kind.B), 1));
  console.log(middleStore(new Box(new H(Kind.A)), new H(Kind.B), 1));
  console.log(nestedStore(new Box(new H(Kind.A)), new H(Kind.B), 1));
  console.log(elementStore([new H(Kind.A)], new H(Kind.B), 1));
  console.log(indexStep([new H(Kind.A), new H(Kind.B)], 1));
  console.log(shadowed(new H(Kind.A), new H(Kind.A), 1));
  console.log(shadowedIndex([new H(Kind.B), new H(Kind.A)], 0));
  console.log(copied(new H(Kind.A), new H(Kind.B), 2));
};
