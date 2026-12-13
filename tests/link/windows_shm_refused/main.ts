import { RELAXED } from "nish/sync/shm"

// `nish/sync/shm` reaches POSIX shared memory, which Windows does not have:
// an x86_64-w64-windows-gnu build is refused at the import, whatever the
// program uses of it.
export const main = (): void => {
  console.log(`${RELAXED}`)
}
