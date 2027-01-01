// `spawn` drops its task's answer, so the task answers `void` or a `Result`
// it reports itself (NL2646).
import { spawn } from "nish:async"

const load = async (x: i32): Promise<i32> => {
  return x
};

const run = async (): Promise<void> => {
  spawn(load(1))
};

export const main = (): i32 => 0
