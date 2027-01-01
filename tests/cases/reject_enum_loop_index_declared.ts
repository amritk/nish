// An index the loop declares names the same element as the number it holds, in
// the block that declares it and no other, so the path through it is the path
// the code around the loop names. `tsc` refuses each comparison below as TS2367.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

const after = (hs: H[], n: i32): boolean => {
  hs[0].k = Kind.A;
  let i = 0;
  while (i < n) {
    const first = 0;
    hs[first].k = Kind.B;
    i++;
  }
  return hs[0].k === Kind.C; // error: TS2367
};

// The test comes before the store, and before the index is declared.
const head = (hs: H[], n: i32): i32 => {
  let found = 0;
  hs[0].k = Kind.A;
  for (let i = 0; i < n; i++) {
    if (hs[0].k === Kind.C) { // error: TS2367
      found++;
    }
    const first = 0;
    hs[first].k = Kind.B;
  }
  return found;
};

const tested = (hs: H[], n: i32): i32 => {
  let found = 0;
  hs[0].k = Kind.A;
  for (let i = 0; i < n; i++) {
    const first = 0;
    if (hs[first].k === Kind.C) { // error: TS2367
      found++;
    }
    hs[first].k = Kind.B;
  }
  return found;
};

const switched = (hs: H[], n: i32): i32 => {
  let found = 0;
  hs[0].k = Kind.A;
  for (let i = 0; i < n; i++) {
    const first = 0;
    switch (hs[first].k) {
      case Kind.C: // error: TS2678
        found++;
        break;
      default:
        hs[first].k = Kind.B;
    }
  }
  return found;
};

const clause = (hs: H[], n: i32): boolean => {
  hs[0].k = Kind.A;
  for (let i = 0; i < n; i++) {
    switch (i) {
      case 0: {
        const first = 0;
        hs[first].k = Kind.B;
        break;
      }
      default:
        found();
    }
  }
  return hs[0].k === Kind.C; // error: TS2367
};

const found = (): void => {};

// The first loop is the one that names the path through its own index.
const earlier = (hs: H[], n: i32): boolean => {
  for (let i = 0; i < n; i++) {
    const first = 0;
    hs[first].k = Kind.A;
  }
  hs[0].k = Kind.A;
  for (let i = 0; i < n; i++) {
    const other = 0;
    hs[other].k = Kind.B;
  }
  return hs[0].k === Kind.C; // error: TS2367
};

export const main = (): void => {
  const hs = [new H()];
  console.log(after(hs, 2));
  console.log(head(hs, 2));
  console.log(tested(hs, 2));
  console.log(switched(hs, 2));
  console.log(clause(hs, 2));
  console.log(earlier(hs, 2));
};
