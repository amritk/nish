// `enumCount` of an operand that is not a plain path. `--emit-ts` keeps the
// operand for its effects and discards its value with `void`, which `tsc`
// accepts where it refuses an unused value on the left of a comma.
enum Gate {
  Shut = 4,
  Open = 8,
}

const count = (first: boolean, a: Gate, b: Gate): i32 => enumCount(first ? a : b);

export const main = (): i32 => {
  console.log(count(true, Gate.Shut, Gate.Open));
  return 0;
};
