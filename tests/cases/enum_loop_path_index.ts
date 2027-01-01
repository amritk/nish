// A store the loop pass once could not place: through an index the loop declares
// itself, which is not in scope where the pass reads names, and as a statement in
// parentheses. Each drops what the pass knew of `xs[0].k`, so the comparison after
// the loop, which `tsc` accepts, compiles and is true.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

class Row {
  cells: H[] = [new H()];
}

const at: i32 = 1;

const declaredIndex = (xs: H[]): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const i = 0;
    xs[i].k = Kind.B;
    n++;
  }
  return xs[0].k === Kind.B;
};

const declaredElement = (xs: H[], other: H): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  for (let n: i32 = 0; n < 1; n++) {
    const i = 0;
    xs[i] = other;
  }
  return xs[0].k === Kind.B;
};

// The body's `at` is 0, and the module's is 1.
const shadowedIndex = (xs: H[]): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const at = 0;
    xs[at].k = Kind.B;
    n++;
  }
  return xs[0].k === Kind.B;
};

const outerIndex = (xs: H[]): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  do {
    const z: i32 = 0;
    let m: i32 = 0;
    while (m < 1) {
      xs[z].k = Kind.B;
      m++;
    }
    n++;
  } while (n < 1);
  return xs[0].k === Kind.B;
};

// `m` is 0 through `i`, and the store is to `xs[0]`.
const copiedIndex = (xs: H[]): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const i = 0;
    const m = i;
    xs[m].k = Kind.B;
    n++;
  }
  return xs[0].k === Kind.B;
};

// Two blocks each declare an `i`, and the second one's is 0.
const twoBlocks = (xs: H[]): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    {
      const i = 1;
      xs[i].k = Kind.C;
    }
    {
      const i = 0;
      xs[i].k = Kind.B;
    }
    n++;
  }
  return xs[0].k === Kind.B;
};

// One index is the function's and the other the loop's.
const mixedIndexes = (rows: Row[], r: i32): boolean => {
  if (rows[r].cells[0].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    const i = 0;
    rows[r].cells[i].k = Kind.B;
    n++;
  }
  return rows[r].cells[0].k === Kind.B;
};

// The body tests `xs[0]`, which says nothing of `xs[1]`.
const shadowedTest = (xs: H[]): boolean => {
  if (xs[1].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 2) {
    const at = 0;
    if (xs[at].k === Kind.B) {
      break;
    }
    xs[1].k = Kind.C;
    n++;
  }
  return xs[1].k === Kind.A;
};

// The store is to the outer `i`, before a block declares another.
const outerThenShadowed = (xs: H[], i: i32): boolean => {
  if (xs[i].k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    xs[i].k = Kind.B;
    {
      const i = xs.length;
      n += i;
    }
  }
  return xs[i].k === Kind.B;
};

const storeThenBreak = (xs: H[], store: boolean): boolean => {
  if (xs[0].k !== Kind.A) {
    return false;
  }
  let turns: i32 = 0;
  while (turns < 3) {
    if (xs[0].k === Kind.B) {
      break;
    }
    if (store) {
      const zero: i32 = 0;
      xs[zero].k = Kind.B;
    }
    turns++;
  }
  return xs[0].k === Kind.B && turns === 1;
};

const parenthesised = (h: H): boolean => {
  if (h.k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  while (n < 1) {
    (h.k = Kind.B);
    n++;
  }
  return h.k === Kind.B;
};

const parenthesisedUpdate = (h: H): boolean => {
  if (h.k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  for (; n < 1; (h.k = Kind.B)) {
    n++;
  }
  return h.k === Kind.B;
};

const parenthesisedInit = (h: H): boolean => {
  if (h.k !== Kind.A) {
    return false;
  }
  let n: i32 = 0;
  for ((h.k = Kind.B); n < 1; ) {
    n++;
  }
  return h.k === Kind.B;
};

const fresh = (k: Kind): H => {
  const h = new H();
  h.k = k;
  return h;
};

// The head holds `Kind.A` alone, so both tests are ones `tsc` accepts: the first
// leaves `xs[0].k` no member, and a comparison of nothing is not refused.
const testedBefore = (xs: H[]): i32 => {
  if (xs.length < 1) {
    return -1;
  }
  xs[0].k = Kind.A;
  let n: i32 = 0;
  for (let q: i32 = 0; q < 2; q++) {
    if (xs[0].k !== Kind.A) {
      if (xs[0].k === Kind.A) {
        n = 1;
      }
    }
    const i = 0;
    xs[i].k = Kind.A;
  }
  return n;
};

export const main = (): void => {
  console.log(declaredIndex([fresh(Kind.A)]));
  console.log(declaredElement([fresh(Kind.A)], fresh(Kind.B)));
  console.log(shadowedIndex([fresh(Kind.A), fresh(Kind.C)]) && at === 1);
  console.log(outerIndex([fresh(Kind.A)]));
  console.log(copiedIndex([fresh(Kind.A)]));
  console.log(twoBlocks([fresh(Kind.A), fresh(Kind.A)]));
  console.log(mixedIndexes([new Row()], 0));
  console.log(shadowedTest([fresh(Kind.B), fresh(Kind.A)]));
  console.log(outerThenShadowed([fresh(Kind.A)], 0));
  console.log(storeThenBreak([fresh(Kind.A)], true));
  console.log(parenthesised(fresh(Kind.A)));
  console.log(parenthesisedUpdate(fresh(Kind.A)));
  console.log(parenthesisedInit(fresh(Kind.A)));
  console.log(testedBefore([fresh(Kind.A)]));
};
