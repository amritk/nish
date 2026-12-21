// NL2395 for `fill` on `boolean[]`: a boolean slot is an `i8` (#3457), and the
// one-byte branch of `emitFill` in `src/codegen/arrays.ts` would hand its `i1`
// value to `llvm.memset` as a byte, so the checker refusing it is what keeps
// that branch unreachable for a boolean (#3490).
export const main = (): i32 => {
  const flags: boolean[] = [false, false, false];
  flags.fill(true);
  return 0;
};
