// WP103 S4: when every call of an `awaitAll` answers a `Result`, the first one
// to end with `Err` cancels the others, and the join still waits for them all.
// `fails` errs after 1 ms; `waits`, parked on a minute, is told `Cancelled` and
// says so in its own answer. A join whose calls all answer `Ok` cancels nothing.
import { awaitAll, sleep } from "nish:async"

const fails = async (ms: i32): Promise<Result<i32, string>> => {
  await sleep(ms)
  return Err("refused")
};

const waits = async (ms: i32): Promise<Result<i32, string>> => {
  const slept = await sleep(ms)
  return slept ? Ok(ms) : Err("cancelled")
};

const say = (r: Result<i32, string>): string => (r.isOk() ? `ok ${r.value}` : `err ${r.error}`)

export const main = async (): Promise<i32> => {
  const [a, b] = await awaitAll(waits(60000), fails(1))
  console.log(say(a))
  console.log(say(b))
  const [c, d] = await awaitAll(waits(2), waits(1))
  console.log(say(c))
  console.log(say(d))
  return 0
};
