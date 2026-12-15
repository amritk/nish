import { zonedDateTimeFrom } from "nish/temporal"

// An IANA zone, without `--embed-tzdata`: a wasm32 build has no zone files to read, so the
// build is refused once, naming the flag that compiles the zones in.
export const main = (): void => {
  const zoned = zonedDateTimeFrom("2024-03-10T12:00:00-04:00[America/New_York]")
  console.log(zoned.ok ? zoned.value.toString() : zoned.error)
}
