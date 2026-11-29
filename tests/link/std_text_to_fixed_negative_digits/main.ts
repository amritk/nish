// `toFixed` refuses a digit count below 0, where JavaScript throws a
// `RangeError`. With a constant `-1` the native build is refused at compile
// time with NL2828; `tests/run.js` holds the run under Node to the panic.
import { toFixed } from "../../../std/text.ts";

export const main = (): number => {
  console.log(`before: ${toFixed(1.5, 0)}`);
  console.log(`after: ${toFixed(1.5, -1)}`);
  return 0;
};
