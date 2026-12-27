// A `default` in the middle is a clause like any other: one that can reach its
// own end is refused, even when only an empty clause is left after it.
const last = (n: number): number => {
  let out = 0;
  switch (n) {
    case 0:
      out = 5;
      break;
    default:
      out += 1;
    case 7:
  }
  return out;
};

export const test = (): number => last(0);
