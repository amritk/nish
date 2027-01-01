// WP103 S5: `raceAll` outside the declaration that names its answers (NL2963).
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  raceAll(load(1), load(2))
};

export const main = (): i32 => 0
