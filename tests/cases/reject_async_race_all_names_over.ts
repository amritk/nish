// WP103 S5: two names more than calls: the position is one name, and each
// answer is one (NL2963).
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<i32> => {
  const [i, a, b, c] = await raceAll(load(1), load(2))
  return i + a + b + c
};

export const main = (): i32 => 0
