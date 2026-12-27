// A body that already has an error is not also said to run into the next
// clause: what looks like a missing `break` may be what the error left out.
// tests/suite/cases.js counts the diagnostics, which the `.err` cannot.
const grade = (n: number): number => {
  let points = 0;
  switch (n) {
    case 1:
      points = absent;
    default:
      points = 1;
  }
  return points;
};

export const test = (): number => grade(1);
