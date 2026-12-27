// The `break` the first clause lacks would lead to the `return` below, so that
// line is not reported as unreachable although the last clause returns.
// tests/suite/cases.js counts the diagnostics, which the `.err` cannot.
const grade = (n: number): number => {
  let points = 0;
  switch (n) {
    case 1:
      points = 10;
    default:
      return 2;
  }
  return points;
};

export const test = (): number => grade(1);
