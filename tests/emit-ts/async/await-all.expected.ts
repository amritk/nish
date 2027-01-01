// `awaitAll` is `Promise.all` under Node: the answers come back in the order
// the calls are written, destructured as the native build does. So is a join
// where one call answers a `Result` and another does not, which cancels nothing.
import { Result, Ok, Err } from "nish/runtime"
import type { i32 } from "nish/runtime"
import { awaitAll } from "nish/runtime/async.mjs"

const square = async (x: i32): Promise<i32> => {
  return Math.imul(x, x)
};

const label = async (x: i32): Promise<string> => {
  return `n${x}`
};

const parse = async (x: i32): Promise<Result<i32, string>> => {
  return x > 0 ? Ok(x) : Err("not positive")
};

export const main = async (): Promise<i32> => {
  const [a, b, c] = await awaitAll(square(3), label(4), square(5))
  console.log(a)
  console.log(b)
  console.log(c)
  const [bad, good] = await awaitAll(parse(0), square(6))
  console.log(bad.isErr() ? bad.error : "ok")
  console.log(good)
  return 0
};
