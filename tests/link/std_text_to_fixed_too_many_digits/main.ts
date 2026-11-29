// `toFixed` refuses more than 100 digits, where JavaScript throws a
// `RangeError`. `tests/run.js` holds the native run and the run under Node to
// the same message.
import { toFixed } from "../../../std/text.ts";

export const main = (): number => {
  // Read from an array, so the call has no constant argument the compiler
  // refuses (docs/LANGUAGE.md, "Contracts a call must meet"): it panics when run.
  const hidden: i32[] = [101];
  console.log(`before: ${toFixed(1.5, 100).length}`);
  console.log(`after: ${toFixed(1.5, hidden[0])}`);
  return 0;
};
