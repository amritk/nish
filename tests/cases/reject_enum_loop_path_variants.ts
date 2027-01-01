// `u.f` is one enum in each variant of `u`, and the loop follows it as the one
// its narrowed variant declares, whichever is named first in the union. The
// loop's last store is the one that reaches its end, so `tsc` refuses each
// comparison below as TS2367.
enum Tag {
  X,
  Y,
}

enum E1 {
  P,
  Q,
  R,
}

enum E2 {
  S,
  T,
  U,
}

class V1 {
  readonly tag: Tag.X = Tag.X;
  f: E1 = E1.P;
}

class V2 {
  readonly tag: Tag.Y = Tag.Y;
  f: E2 = E2.S;
}

type Last = V2 | V1;
type First = V1 | V2;

const last = (u: Last, n: i32): boolean => {
  if (u.tag === Tag.Y) {
    u.f = E2.S;
    let i = 0;
    while (i < n) {
      u.f = E2.T;
      u.f = E2.U;
      i++;
    }
    return u.f === E2.T; // error: TS2367
  }
  return false;
};

const first = (u: First, n: i32): boolean => {
  if (u.tag === Tag.Y) {
    u.f = E2.S;
    let i = 0;
    while (i < n) {
      u.f = E2.T;
      u.f = E2.U;
      i++;
    }
    return u.f === E2.T; // error: TS2367
  }
  return false;
};

const other = (u: Last, n: i32): boolean => {
  if (u.tag === Tag.X) {
    u.f = E1.P;
    let i = 0;
    while (i < n) {
      u.f = E1.Q;
      u.f = E1.R;
      i++;
    }
    return u.f === E1.Q; // error: TS2367
  }
  return false;
};

export const main = (): void => {
  console.log(last(new V2(), 2));
  console.log(first(new V2(), 2));
  console.log(other(new V1(), 2));
};
