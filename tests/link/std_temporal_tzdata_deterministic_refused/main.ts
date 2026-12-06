import { zonedDateTimeFrom } from "nish/temporal"

// An IANA zone, without `--embed-tzdata`: `--deterministic` refuses the
// host's zone files, which differ between hosts, so the build is refused
// once, naming the flag that compiles the zones in.
export const main = (): void => {
  console.log(zonedDateTimeFrom("2024-03-10T12:00:00-04:00[America/New_York]").toString())
}
