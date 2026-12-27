// A clause with statements that can reach its own end, with another clause
// after it, is refused: `break` is nearly always what is missing.
const grade = (n: number): number => {
  let points = 0;
  switch (n) {
    case 2:
      points += 10;
    case 1:
      points += 1;
      break;
    default:
      points = -1;
  }
  return points;
};

export const test = (): number => grade(2);
