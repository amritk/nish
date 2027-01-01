// WP103 S5: a hole over `raceAll` is named for what it is, under `raceAll`'s own
// form. The winner's position is not to be skipped either.
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<i32> => {
  const [, a, b] = await raceAll(load(1), load(2))
  return a + b
};

export const main = (): i32 => 0
