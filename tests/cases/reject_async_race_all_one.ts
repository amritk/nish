// WP103 S5: `raceAll` of one call: it joins two to eight (NL2963).
import { raceAll } from "nish:async"

async function load(x: i32): Promise<i32> {
  return x
}

async function run(): Promise<void> {
  const [i, a] = await raceAll(load(1))
}

export const main = (): i32 => 0
