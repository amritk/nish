// A `switch` in a loop whose `default` leaves by `continue` or `return` holds
// after it what its other exits hold, which the loop pass and the checker read
// alike: the `default` that left is no exit. Each comparison is one `tsc` accepts.
enum Kind {
  A,
  B,
  C,
}

class H {
  k: Kind = Kind.A;
}

enum Tag {
  X,
  Y,
}

class V1 {
  readonly tag: Tag.X = Tag.X;
  a: i32 = 1;
}

class V2 {
  readonly tag: Tag.Y = Tag.Y;
  b: i32 = 2;
}

type U = V1 | V2;

class Box {
  u: U;
  constructor(u: U) {
    this.u = u;
  }
}

const pathContinue = (h: H, n: i32): i32 => {
  let seen = 0;
  for (let i = 0; i < n; i++) {
    switch (h.k) {
      default: {
        if (h.k === Kind.B) {
          continue;
        }
      }
    }
    seen += h.k === Kind.A ? 1 : 10;
    break;
  }
  return seen;
};

const localWhile = (start: Kind, n: i32): i32 => {
  let k: Kind = start;
  let i = 0;
  while (i < n) {
    i++;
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
    if (k === Kind.C) {
      return i;
    }
  }
  return k === Kind.B ? -1 : 0;
};

const pathReturn = (h: H, n: i32): i32 => {
  for (let i = 0; i < n; i++) {
    switch (h.k) {
      default: {
        if (h.k === Kind.B) {
          return 20;
        }
      }
    }
    h.k = h.k === Kind.A ? Kind.C : Kind.B;
  }
  return h.k === Kind.C ? 30 : 40;
};

const tagContinue = (u: U, n: i32): i32 => {
  let seen = 0;
  for (let i = 0; i < n; i++) {
    switch (u.tag) {
      default: {
        if (u.tag === Tag.Y) {
          continue;
        }
      }
    }
    seen += u.a;
    break;
  }
  return seen;
};

const tagPath = (box: Box, n: i32): i32 => {
  let seen = 0;
  for (let i = 0; i < n; i++) {
    switch (box.u.tag) {
      default: {
        if (box.u.tag === Tag.Y) {
          continue;
        }
      }
    }
    seen += box.u.tag === Tag.X ? 1 : 10;
    break;
  }
  return seen;
};

const holding = (k: Kind): H => {
  const h = new H();
  h.k = k;
  return h;
};

export const main = (): void => {
  console.log(pathContinue(holding(Kind.A), 2));
  console.log(pathContinue(holding(Kind.B), 2));
  console.log(pathContinue(holding(Kind.C), 2));
  console.log(localWhile(Kind.A, 2));
  console.log(localWhile(Kind.B, 2));
  console.log(localWhile(Kind.C, 2));
  console.log(pathReturn(holding(Kind.A), 1));
  console.log(pathReturn(holding(Kind.A), 2));
  console.log(pathReturn(holding(Kind.B), 1));
  console.log(tagContinue(new V1(), 2));
  console.log(tagContinue(new V2(), 2));
  console.log(tagPath(new Box(new V1()), 2));
  console.log(tagPath(new Box(new V2()), 2));
};
