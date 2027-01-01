// After a `switch`, what it was on holds what the exits hold: a `default` that
// returned for `Kind.B` leaves it out. `tsc` refuses each comparison as TS2367.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

const path = (h: H): i32 => {
  switch (h.k) {
    default: {
      if (h.k === Kind.B) {
        return 1;
      }
      break;
    }
  }
  return h.k === Kind.B ? 2 : 3; // error: TS2367
};

const local = (start: Kind, n: i32): i32 => {
  let k: Kind = start;
  for (let i = 0; i < n; i++) {
    switch (k) {
      case Kind.A:
        k = Kind.C;
        break;
      default: {
        if (k === Kind.B) {
          continue;
        }
      }
    }
    if (k === Kind.B) { // error: TS2367
      return 2;
    }
  }
  return 3;
};

export const main = (): void => {
  console.log(path(new H()));
  console.log(local(Kind.A, 2));
};
