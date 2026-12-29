import { sleep } from "nish:async"

/** The lane whose `Err` cancels its sibling. */
export async function fails(): Promise<Result<i32, string>> {
  await sleep(1)
  return Err("refused")
}
