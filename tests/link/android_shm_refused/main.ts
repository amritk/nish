// An Android build is refused at this import, whatever the program uses of it.
import { RELAXED } from "nish/sync/shm"

export const main = (): void => {
  console.log(`${RELAXED}`)
}
