// `awaitAll` of one call: it joins two to eight, one name per call
// (NL2647).
import { awaitAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  const [a] = await awaitAll(load(1))
};

export const main = (): i32 => 0
