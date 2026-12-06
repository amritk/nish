// NL2860: a `switch` over an enum with no `default` that names no `case` for
// a member runs none of its clauses for that member.
enum Color {
  Red,
  Green,
  Blue,
}

const code = (c: Color): i32 => {
  switch (c) {
    case Color.Red:
      return 1;
    case Color.Green:
      return 2;
  }
  return 0;
};

export const main = (): i32 => code(Color.Blue);
