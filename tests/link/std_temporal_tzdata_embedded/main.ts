import { instantFrom, zonedDateTimeFrom } from "nish/temporal"

// `--embed-tzdata=named` compiles in only the zones this source quotes, so
// the build resolves them without the host's zone files, under any case the
// source spells them in.
export const main = (): void => {
  console.log(zonedDateTimeFrom("2024-03-10T12:00:00-04:00[America/New_York]").toString())
  console.log(zonedDateTimeFrom("2024-07-01T09:30:00+02:00[europe/paris]").toString())
  console.log(instantFrom("2024-01-01T00:00:00Z").toZonedDateTimeISO("Asia/Kolkata").toString())
}
