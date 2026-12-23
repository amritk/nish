// A builder a task's arrow captures is shared with the task as an argument is.
import { sleep, spawn } from "nish:async"
import { builder } from "nish:string"

const work = async (write: () => void): Promise<void> => {
  await sleep(1)
  write()
}

export const main = async (): Promise<i32> => {
  const b = builder()
  spawn(
    work(() => {
      b.append("x")
    })
  )
  await sleep(10)
  return b.length
}
