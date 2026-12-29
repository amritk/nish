// WP103 S5: a `raceAll` cancels its other calls when the first ends, whatever
// they answer, and a Node promise is not a task to cancel, so `--emit-ts`
// refuses every one (NL4018) and writes nothing. These two answer no `Result`,
// so it is not the `awaitAll` rule that refuses them.
import { raceAll } from "nish:async"

async function plain(x: i32): Promise<i32> {
  return x
}

export async function main(): Promise<i32> {
  const [i, a, b] = await raceAll(plain(1), plain(2))
  return i + a + b > 0 ? 0 : 1
}
