// `{}` is a statement, so this clause is not an empty one that shares the next
// body: it is a body that does nothing and runs on.
const grade = (n: number): number => {
  switch (n) {
    case 2: {
    }
    case 1:
      return 1;
  }
  return 0;
};

export const test = (): number => grade(2);
