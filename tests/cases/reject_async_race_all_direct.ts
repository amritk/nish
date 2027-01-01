// WP103 S5: `raceAll` takes direct calls to async functions, as `awaitAll` does.
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<i32> => {
  const [i, a, b] = await raceAll(load(1), 2)
  return i + a + b
};

export const main = (): i32 => 0
