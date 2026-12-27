// Every clause that runs on is refused, not only the first: the clauses after
// a refused one are still checked. The `.err` names the second.
const grade = (n: number): number => {
  let points = 0;
  switch (n) {
    case 1:
      points = 10;
    case 2:
      points = 20;
    default:
      points = 1;
  }
  return points;
};

export const test = (): number => grade(1);
