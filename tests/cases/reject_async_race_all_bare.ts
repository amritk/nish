// WP103 S5: `raceAll` outside the declaration that names its answers (NL2963).
import { raceAll } from "nish:async"

async function load(x: i32): Promise<i32> {
  return x
}

async function run(): Promise<void> {
  raceAll(load(1), load(2))
}

export const main = (): i32 => 0
