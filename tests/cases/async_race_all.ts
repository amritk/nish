// WP103 S5: `raceAll` answers which call ended first, then every answer. The
// first to end cancels the other, which is parked on a minute here: its wait
// answers at once, it reports `cancelled`, and the join binds that answer too.
import { raceAll, sleep } from "nish:async"

const quick = async (ms: i32): Promise<i32> => {
  await sleep(ms)
  return 7
};

const parked = async (ms: i32): Promise<string> => {
  const slept = await sleep(ms)
  return slept ? "slept" : "cancelled"
};

export const main = async (): Promise<i32> => {
  const [first, a, b] = await raceAll(parked(60000), quick(1))
  console.log(`winner ${first}: ${a}, ${b}`)
  return 0
};
