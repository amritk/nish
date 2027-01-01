// `nish/atoms/ascii`'s `isDigitCode` beside the two compares each of its callers
// carried before it: every byte, every UTF-16 code unit a string can hold, and
// the codes outside both that a caller's "no byte here" answer can be.
import { isDigitCode } from "nish/atoms/ascii";
import { Suite } from "nish/testing";

const compares = (c: i32): boolean => c >= 48 && c <= 57;

/** The answer of a search that found no code: one past the last it tried. */
const NONE: i32 = 65536;

export const main = (): i32 => {
  const t = new Suite("wp68 digit");

  let wrong: i32 = NONE;
  const seen: string[] = [];
  for (let c: i32 = -256; c < 65536; c++) {
    if (isDigitCode(c) !== compares(c)) {
      wrong = c;
    }
    if (isDigitCode(c)) {
      seen.push(String.fromCharCode(c));
    }
  }
  t.eqI32("no code isDigitCode answers otherwise than the compares", wrong, NONE);
  t.eqStr("the codes that are digits, in order", seen.join(""), "0123456789");

  // What the compares themselves answer, at each end of the run.
  t.ok("/ is not a digit", !isDigitCode(47));
  t.ok("0", isDigitCode(48));
  t.ok("9", isDigitCode(57));
  t.ok(": is not a digit", !isDigitCode(58));
  // Beyond the loop's range: a digit's code but for a high bit, and the ends.
  t.ok("a code 65536 past a digit", !isDigitCode(65536 + 48));
  t.ok("the greatest code", !isDigitCode(2147483647));
  t.ok("the least code", !isDigitCode(-2147483648));
  return t.done();
};
