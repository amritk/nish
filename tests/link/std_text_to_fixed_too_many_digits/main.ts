// `toFixed` refuses more than 100 digits, where JavaScript throws a
// `RangeError`. With a constant `101` the native build is refused at compile
// time with NL2828; `tests/run.js` holds the run under Node to the panic.
import { toFixed } from "../../../std/text.ts";

export const main = (): number => {
  console.log(`before: ${toFixed(1.5, 100).length}`);
  console.log(`after: ${toFixed(1.5, 101)}`);
  return 0;
};
