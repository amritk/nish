// WP103 S4: an `awaitAll` whose every call answers a `Result` cancels the
// others on the first `Err`, and a Node promise is not a task to cancel, so
// `--emit-ts` refuses it (NL4018) and writes nothing. `both`, whose second call
// answers a plain value, is `Promise.all` and is not what is refused. The
// parentheses around a call do not hide it.
import { awaitAll } from "nish:async"

const parse = async (x: i32): Promise<Result<i32, string>> => {
  return x > 0 ? Ok(x) : Err("not positive")
};

const plain = async (x: i32): Promise<i32> => {
  return x
};

const both = async (): Promise<i32> => {
  const [a, b] = await awaitAll(parse(1), plain(2))
  return a.isOk() ? b : 0
};

export const main = async (): Promise<i32> => {
  const s = await both()
  console.log(s)
  const [a, b] = await awaitAll((parse(3)), parse(4))
  return a.isOk() && b.isOk() ? 0 : 1
};
