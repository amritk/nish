// The local zone reads $TZ (env) and the /etc/localtime link and the zone
// file (fs.read): nowTimeZoneId reaches those two and nothing else.
import { nowTimeZoneId } from "nish/temporal"

export const main = (): i32 => {
  console.log(nowTimeZoneId().length > 0 ? "a zone" : "no zone")
  return 0
}
