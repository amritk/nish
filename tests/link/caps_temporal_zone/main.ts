// A program that parses a zoned string reaches the TZif loader: env for
// $TZDIR and fs.read for the zone file, and nothing else. The zone here is
// UTC, so the run reads no file; the capabilities are what the code can reach.
import { ZonedDateTime, zonedDateTimeFrom } from "nish/temporal"

export const main = (): i32 => {
  const moment: Result<ZonedDateTime, string> = zonedDateTimeFrom("2024-03-10T12:00:00+00:00[UTC]")
  console.log(moment.ok ? moment.value.toString() : moment.error)
  return 0
}
