// WP103 S5: `raceAll` of nine calls, one more than a join takes (NL2963).
import { raceAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  const [w, a, b, c, d, e, f, g, h, i] = await raceAll(
    load(1),
    load(2),
    load(3),
    load(4),
    load(5),
    load(6),
    load(7),
    load(8),
    load(9)
  )
};

export const main = (): i32 => 0
