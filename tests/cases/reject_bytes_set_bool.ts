// NL2395 for `set` on `boolean[]`: the checker refuses it, so `emitSet` in
// `src/codegen/arrays.ts` never copies boolean slots (#3490).
export const main = (): i32 => {
  const from: boolean[] = [true, false];
  const into: boolean[] = [false, false, false];
  into.set(from, 1);
  return 0;
};
