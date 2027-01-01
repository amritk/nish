// `awaitAll` outside the declaration that names its answers (NL2647).
import { awaitAll } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  awaitAll(load(1), load(2))
};

export const main = (): i32 => 0
