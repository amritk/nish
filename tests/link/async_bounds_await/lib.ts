// The other tasks of `main.ts`: `nine` suspends once and answers 9, and
// `popTo` shortens the shared array while the task that checked it waits.
import { sleep } from "nish:async"

export class Box {
  xs: i32[] = []
}

export const nine = async (): Promise<i32> => {
  await sleep(1)
  return 9
}

export const popTo = async (b: Box, n: i32): Promise<i32> => {
  while (b.xs.length > n) {
    b.xs.pop()
  }
  return b.xs.length
}
