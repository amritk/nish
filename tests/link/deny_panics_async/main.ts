// `--deny-panics` refuses a descriptor wait twice: the poller's creation
// (`async-poller`) and the scheduler's wait (`async-wait`) each exit when the
// system fails, and no proof removes either (`panics_async_exits` lists both).
import { readable } from "nish:async"

export async function main(): Promise<i32> {
  const r = await readable(-1)
  console.log(`${r}`)
  return 0
}
