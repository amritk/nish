// WP57 S3d: `./shapes` keeps a private class `Map` while this module uses the
// global one, so the two are types of their own. `map_clash` is the same
// program with the class exported, which stays refused (NL3030).
import { area } from "./shapes"

export const main = (): i32 => {
  const counts = new Map<string, i32>()
  counts.set("k", 3)
  counts.set("j", 4)
  console.log(`${counts.size} ${area()}`)
  return 0
}
