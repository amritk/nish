// `equalBytes` and `compareBytes` keep no unproven panic site: each
// lane-wise load in `std/bytes.ts` sits behind a loop test
// `src/analysis/bounds.ts` proves, and each scalar read behind its own, so
// this caller builds with `--deny-panics` (`args`) and needs no opt-out. A
// lexer matches keywords held in constant tables against its source, through
// the lane loop and the scalar tail, and off the end of the source.
import { compareBytes, equalBytes } from "nish/bytes";

const LET: readonly u8[] = [108, 101, 116]; // "let"
const ASYNC_FUNCTION: readonly u8[] = [97, 115, 121, 110, 99, 32, 102, 117, 110, 99, 116, 105, 111, 110, 32, 102, 40]; // "async function f("

export const main = (): i32 => {
  // "x; async function f(){} let"
  const src: u8[] = [120, 59, 32, 97, 115, 121, 110, 99, 32, 102, 117, 110, 99, 116, 105, 111, 110, 32, 102, 40, 41, 123, 125, 32, 108, 101, 116];
  console.log(`${equalBytes(src, 3, ASYNC_FUNCTION, 0, toI32(ASYNC_FUNCTION.length))}`);
  console.log(`${equalBytes(src, 2, ASYNC_FUNCTION, 0, toI32(ASYNC_FUNCTION.length))}`);
  console.log(`${equalBytes(src, 24, LET, 0, toI32(LET.length))}`);
  console.log(`${equalBytes(src, 25, LET, 0, toI32(LET.length))}`);
  const r = compareBytes(src, 3, ASYNC_FUNCTION, 0, 17);
  console.log(r.ok ? `ok ${r.value}` : `err ${r.error}`);
  const s = compareBytes(src, 0, LET, 0, 3);
  console.log(s.ok ? `ok ${s.value}` : `err ${s.error}`);
  const t = compareBytes(src, 25, LET, 0, 3);
  console.log(t.ok ? `ok ${t.value}` : `err ${t.error}`);
  return 0;
};
