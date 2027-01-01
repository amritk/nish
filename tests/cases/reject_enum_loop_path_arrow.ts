// A path written by an arrow the loop calls holds what the loop itself stored,
// as `tsc` reads it: a call changes no narrowing. `tsc` refuses each comparison
// below as TS2367.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

const nested = (h: H, n: i32): boolean => {
  let found = false;
  h.k = Kind.A;
  for (let i = 0; i < n; i++) {
    const write = (): void => {
      h.k = Kind.B;
    };
    if (h.k === Kind.B) { // error: TS2367
      found = true;
    }
    write();
  }
  return found || h.k === Kind.C; // error: TS2367
};

export const main = (): void => {
  console.log(nested(new H(), 2));
};
