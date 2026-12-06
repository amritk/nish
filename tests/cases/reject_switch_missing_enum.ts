// `Color.Blue` runs none of the clauses, and nothing says that is meant
// (NL2860).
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
