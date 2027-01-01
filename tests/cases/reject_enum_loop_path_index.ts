// A store through an index the loop declares reaches the element that index
// names and no other: `tsc` refuses each comparison below as TS2367.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

class W {
  k: Kind = Kind.A;
  xs: H[] = [new H(), new H()];
}

const otherField = (w: W): boolean => {
  if (w.k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const i = 0;
    w.xs[i].k = Kind.B;
    n++;
  }
  return w.k === Kind.C; // error: TS2367
};

const otherElement = (xs: H[]): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const i = 1;
    xs[i].k = Kind.B;
    n++;
  }
  return xs[0].k === Kind.B; // error: TS2367
};

// `i` has the type `i32`, so `m` is keyed by itself and not by 0.
const annotatedCopy = (copied: H[]): boolean => {
  if (copied[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const i: i32 = 0;
    const m = i;
    copied[m].k = Kind.B;
    n++;
  }
  return copied[0].k === Kind.B; // error: TS2367
};

export const main = (): void => {
  const w = new W();
  console.log(otherField(w));
  console.log(otherElement(w.xs));
  console.log(annotatedCopy(w.xs));
};
