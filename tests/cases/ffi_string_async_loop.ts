// A loop that hands one string to C and awaits between the calls keeps what
// its NUL test found (`src/codegen/checked-strings.ts`) in the async
// function's frame, so the flag is still there on the pass after a suspension.
import { sleep } from "nish:async"

declare function strlen(s: string): i64

const total = async (s: string): Promise<i64> => {
  let sum: i64 = 0
  for (let i = 0; i < 3; i++) {
    await sleep(1)
    sum = sum + strlen(s)
  }
  return sum
};

export const main = async (): Promise<number> => {
  // Built at run time, so the compiler cannot prove it holds no NUL.
  const word = `abcd${process.argv.length}`
  const sum = await total(word)
  console.log(`${sum}`)
  return 0
};
