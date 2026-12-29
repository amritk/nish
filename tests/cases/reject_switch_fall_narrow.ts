// A body that a group of empty labels shares is reached with either variant,
// so the label written next to it does not narrow `s` there: reading `side` is
// refused as it would be by TypeScript.
enum Kind {
  Circle,
  Square,
}

class Circle {
  readonly kind: Kind.Circle = Kind.Circle;
  r: i32;
  constructor(r: i32) {
    this.r = r;
  }
}

class Square {
  readonly kind: Kind.Square = Kind.Square;
  side: i32;
  constructor(side: i32) {
    this.side = side;
  }
}

type Shape = Circle | Square;

const size = (s: Shape): i32 => {
  let n: i32 = 0;
  switch (s.kind) {
    case Kind.Circle:
    case Kind.Square:
      n += s.side;
      break;
  }
  return n;
};

export const test = (): number => {
  return size(new Square(3));
};
