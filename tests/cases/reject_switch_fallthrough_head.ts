// A `switch` whose value is refused has none of its clauses checked, so a
// clause that runs on adds nothing to the one error, and neither does what
// the clauses after it say. tests/suite/cases.js counts the diagnostics.
const grade = (n: number): number => {
  let points = n;
  switch (absent) {
    case 1:
      points = 10;
    case 2:
      points = missing;
      break;
    default:
      points = 1;
  }
  return points;
};

export const test = (): number => grade(1);
