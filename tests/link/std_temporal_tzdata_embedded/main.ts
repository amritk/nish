import { instantFrom, zonedDateTimeFrom } from "nish/temporal"

// `--embed-tzdata=named` compiles in only the zones this source quotes, so
// the build resolves them without the host's zone files, under any case the
// source spells them in.
const run = (): Result<void, string> => {
  console.log(zonedDateTimeFrom("2024-03-10T12:00:00-04:00[America/New_York]").orReturn().toString())
  console.log(zonedDateTimeFrom("2024-07-01T09:30:00+02:00[europe/paris]").orReturn().toString())
  console.log(instantFrom("2024-01-01T00:00:00Z").orReturn().toZonedDateTimeISO("Asia/Kolkata").orReturn().toString())
  return Ok()
}

export const main = (): void => {
  const done = run()
  if (!done.ok) {
    console.log(done.error)
  }
}
