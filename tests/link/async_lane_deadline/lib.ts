import { sleep } from "nish:async"

/** The lane whose `Err` cancels its sibling. */
export const fails = async (): Promise<Result<i32, string>> => {
  await sleep(1)
  return Err("refused")
};
