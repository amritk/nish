// WP103 S4: a generic's `awaitAll` joins `Result`s in one instance and plain
// values in another. One instance that needs the cancel refuses the module
// (NL4018), whichever is walked first: here the `Result` instance is called
// first.
import { awaitAll } from "nish:async"

async function echo<T>(x: T): Promise<T> {
  return x
}

async function join<T>(x: T, y: T): Promise<T> {
  const [a, b] = await awaitAll(echo(x), echo(y))
  console.log("joined")
  return a
}

const parse = (x: i32): Result<i32, string> => (x > 0 ? Ok(x) : Err("not positive"))

export async function main(): Promise<i32> {
  const r = await join(parse(1), parse(2))
  const n = await join(3, 4)
  console.log(n)
  return r.isOk() ? 0 : 1
}
