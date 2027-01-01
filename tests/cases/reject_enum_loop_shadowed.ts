// A name the loop declares again is another variable, so a path from
// the one around it holds what the loop stored through that one alone. `tsc`
// refuses each comparison below as TS2367.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

const keep = (k: Kind): Kind => k;

const pathRoot = (h: H, n: i32): boolean => {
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
  return h.k === Kind.B; // error: TS2367
};

// `h` is the element of `hs` in the body, and the parameter after it.
const loopVariable = (h: H, hs: H[]): boolean => {
  h.k = Kind.A;
  for (const h of hs) {
    h.k = Kind.B;
  }
  return h.k === Kind.B; // error: TS2367
};

export const main = (): void => {
  console.log(pathRoot(new H(), 2));
  console.log(loopVariable(new H(), [new H()]));
};
