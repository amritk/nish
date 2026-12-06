// A `switch` over a union's tag that leaves a variant out falls past every
// clause for that variant (NL2860).
enum Kind {
  Circle,
  Square,
}

interface Circle {
  readonly kind: Kind.Circle;
  r: i32;
}

interface Square {
  readonly kind: Kind.Square;
  s: i32;
}

type Shape = Circle | Square;

const size = (shape: Shape): i32 => {
  switch (shape.kind) {
    case Kind.Circle:
      return shape.r;
  }
  return 0;
};

export const main = (): i32 => {
  const square: Square = { kind: Kind.Square, s: 2 };
  return size(square);
};
