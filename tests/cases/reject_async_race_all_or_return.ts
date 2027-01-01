// WP103 S5: an `orReturn()` in the arguments of a later call would return while
// the calls before it wait, so a race refuses it as `awaitAll` does (NL2962).
import { raceAll, sleep } from "nish:async"

const parse = (text: string): Result<i32, string> => (text === "1" ? Ok(1) : Err("not one"))

const slow = async (value: i32): Promise<i32> => {
  await sleep(1)
  return value
};

const either = async (text: string): Promise<Result<i32, string>> => {
  const [i, a, b] = await raceAll(slow(parse(text).orReturn()), slow(parse(text).orReturn()))
  return Ok(i === 0 ? a : b)
};

export const main = async (): Promise<i32> => {
  const r = await either("2")
  return r.isOk() ? 0 : 1
};
