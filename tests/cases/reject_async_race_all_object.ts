// WP103 S5: an object pattern over `raceAll` is named for what it is.
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<i32> => {
  const { a, b } = await raceAll(load(1), load(2))
  return a + b
};

export const main = (): i32 => 0
