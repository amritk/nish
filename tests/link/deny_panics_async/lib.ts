// The wait `main.ts` awaits under `--deny-panics`.
import { readable } from "nish:async"

/** Whether `fd` is readable: `false` for a closed one, or a failed poller. */
export async function isReadable(fd: i32): Promise<boolean> {
  return await readable(fd)
}
