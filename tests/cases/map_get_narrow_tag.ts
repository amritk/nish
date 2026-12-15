// #3263: a union value read with `Map.get` and proved present by
// `!== undefined` is narrowed by a test of its tag, as a `V | null` local is
// after `!== null`: in an `if`, a ternary's arm, a `switch`, after an early
// return, and on the right of `&&`.
enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle;
  r: i32 = 0;
  constructor(r: i32) {
    this.r = r;
  }
}

class Square {
  readonly kind: Kind.Square = Kind.Square;
  side: i32 = 0;
  constructor(side: i32) {
    this.side = side;
  }
}

type Shape = Circle | Square;

const area = (m: Map<string, Shape>, k: string): i32 => {
  const s = m.get(k);
  if (s === undefined) {
    return -1;
  }
  switch (s.kind) {
    case Kind.Circle:
      return s.r;
    case Kind.Square:
      return s.side;
  }
};

const found = (m: Map<string, Shape>): Shape | null => {
  const s = m.get("c");
  return s === undefined ? null : s;
};

export const main = (): i32 => {
  const m = new Map<string, Shape>();
  m.set("c", new Circle(2));
  m.set("s", new Square(5));
  const c = m.get("c");
  if (c !== undefined) {
    if (c.kind === Kind.Circle) {
      console.log(`circle ${c.r}`);
    } else {
      console.log(`square ${c.side}`);
    }
  }
  const s = m.get("s");
  if (s !== undefined) {
    console.log(s.kind === Kind.Square ? s.side : 0);
    console.log(s.kind !== Kind.Square ? s.r : s.side);
  }
  const q = m.get("s");
  const wide = q !== undefined && q.kind === Kind.Square && q.side > 4;
  console.log(`${wide} ${area(m, "c")} ${area(m, "s")} ${area(m, "x")}`);
  const n = found(m);
  if (n !== null && n.kind === Kind.Circle) {
    console.log(`null-narrowed ${n.r}`);
  }
  return 0;
};
