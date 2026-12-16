// #3263: a `Map.get` value proved present is still the whole union until a
// test of its tag narrows it, and the other arm of that test is the other variant.
enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle;
  r: i32 = 1;
}

class Square {
  readonly kind: Kind.Square = Kind.Square;
  side: i32 = 2;
}

type Shape = Circle | Square;

export const main = (): i32 => {
  const m = new Map<string, Shape>();
  m.set("c", new Circle());
  const c = m.get("c");
  if (c !== undefined) {
    if (c.kind === Kind.Circle) {
      return c.side;
    }
  }
  return 0;
};
