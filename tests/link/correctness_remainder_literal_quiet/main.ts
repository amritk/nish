// NL2859's quiet side for a literal dividend, in ./odd.ts. It lives here, not
// in tests/cases, because --emit-ts types `7 % 2` as the literals `2 | 7`,
// which tsc --strict will not compare with `1`.
import { sevenIsOdd } from "./odd";

export const main = (): i32 => {
  console.log(`${sevenIsOdd()}`);
  return 0;
};
