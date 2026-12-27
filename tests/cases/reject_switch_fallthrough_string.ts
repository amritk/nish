// The compatibility dialect's string `switch` refuses a clause that runs into
// the next one too, though it compiles to a chain of comparisons.
const size = (s: string): number => {
  let n = 0;
  switch (s) {
    case "wide":
      n = 10;
    case "tall":
      n += 1;
      break;
    default:
      n = -1;
  }
  return n;
};

export const test = (): number => size("wide");
