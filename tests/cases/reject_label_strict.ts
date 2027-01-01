// A label, and the jump that names it, belong to the `labels` feature of the
// compatibility dialect: strict refuses the statement and names the rewrite.
// `--compat=labels` admits the program (tests/compat-erasure.js runs it there).
const firstPair = (limit: number, target: number): number => {
  let found = -1;
  outer: for (let i = 0; i < limit; i++) {
    for (let j = 0; j < limit; j++) {
      if (i * j === target) {
        found = i * 100 + j;
        break outer;
      }
    }
  }
  return found;
};

export const main = (): void => {
  console.log(`${firstPair(10, 42)}`);
};
