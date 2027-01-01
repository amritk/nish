// WP103 S5: as many names as calls leaves none for the winner's position
// (NL2963). `awaitAll` takes this shape; `raceAll` takes one name more.
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<i32> => {
  const [a, b] = await raceAll(load(1), load(2))
  return a + b
};

export const main = (): i32 => 0
