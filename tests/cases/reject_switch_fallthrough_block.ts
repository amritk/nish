// Braces round a clause's body end nothing: the block has to leave, and here
// one arm of its `if` does not.
const grade = (n: number, twice: boolean): number => {
  let points = 0;
  switch (n) {
    case 2: {
      const bonus = 10;
      if (twice) {
        points = bonus * 2;
        break;
      }
      points = bonus;
    }
    case 1: {
      points += 1;
      break;
    }
  }
  return points;
};

export const test = (): number => grade(2, false);
