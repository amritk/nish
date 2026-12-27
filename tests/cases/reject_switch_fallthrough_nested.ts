// A `switch` on a plain enum without a `default` never terminates, even when
// its labels name every member, so the clause it ends can run into the next.
enum Side {
  Left,
  Right,
}

const pick = (n: i32, side: Side): i32 => {
  switch (n) {
    case 0:
      switch (side) {
        case Side.Left:
          return 1;
        case Side.Right:
          return 2;
      }
    default:
      return 9;
  }
};

export const test = (): number => pick(0, Side.Left);
