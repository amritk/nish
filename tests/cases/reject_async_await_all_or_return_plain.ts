// WP103 S4: the same refusal in a join whose calls answer no `Result`: the
// calls before the `orReturn()` would lose their frames just the same.
import { awaitAll, sleep } from "nish:async"

const parse = (text: string): Result<i32, string> => (text === "1" ? Ok(1) : Err("not one"))

const slow = async (value: i32): Promise<i32> => {
  await sleep(1)
  return value
};

const both = async (text: string): Promise<Result<i32, string>> => {
  const [a, b, c] = await awaitAll(slow(parse(text).orReturn()), slow(2), slow(parse(text).orReturn()))
  return Ok(a + b + c)
};

export const main = async (): Promise<i32> => {
  const r = await both("2")
  return r.isOk() ? 0 : 1
};
