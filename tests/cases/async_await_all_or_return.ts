// WP103 S4: an `orReturn()` is kept in the arguments of a join's first call,
// where no call has started yet, and inside an arrow, where it returns from the
// arrow. `both("2")` returns before `slow` prints anything.
import { awaitAll, sleep } from "nish:async"

const parse = (text: string): Result<i32, string> => (text === "1" ? Ok(1) : Err("not one"))

const apply = (text: string, read: (t: string) => Result<i32, string>): i32 => read(text).unwrapOr(-1)

const slow = async (value: i32): Promise<Result<i32, string>> => {
  console.log(`start ${value}`)
  await sleep(1)
  return Ok(value)
};

const both = async (text: string): Promise<Result<i32, string>> => {
  const [a, b] = await awaitAll(
    slow(parse(text).orReturn()),
    slow(apply(text, (t: string): Result<i32, string> => Ok(parse(t).orReturn() + 1)))
  )
  return Ok(a.unwrapOr(0) + b.unwrapOr(0))
};

const say = (r: Result<i32, string>): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`)

export const main = async (): Promise<i32> => {
  const first = await both("2")
  console.log(say(first))
  const second = await both("1")
  console.log(say(second))
  return 0
};
