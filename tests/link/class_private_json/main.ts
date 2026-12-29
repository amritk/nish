// WP57 S3d: `a.ts` and `b.ts` each decode JSON into a private class `Row`. The
// decoder is written per class, so a set of classes kept by source name would
// write one and hand the other's object to it.
import { readA } from "./a"
import { readB } from "./b"

export const main = (): i32 => {
  console.log(readA("{\"id\":7,\"tag\":\"x\"}"))
  console.log(readB("{\"scale\":2.5,\"on\":true,\"id\":9}"))
  return 0
}
