// WP103 S4: an `orReturn()` in the arguments of a later call would return while
// the calls before it wait, so it is refused, inside a join of `Result`s here.
import { awaitAll, sleep } from "nish:async"

const parse = (text: string): Result<i32, string> => (text === "1" ? Ok(1) : Err("not one"))

const slow = async (value: i32): Promise<Result<i32, string>> => {
  await sleep(1)
  return Ok(value)
};

const both = async (text: string): Promise<Result<i32, string>> => {
  const [a, b] = await awaitAll(slow(1), slow(parse(text).orReturn() + 1))
  return a.isOk() ? b : a
};

export const main = async (): Promise<i32> => {
  const r = await both("2")
  return r.isOk() ? 0 : 1
};
