// Date arithmetic of std/temporal.ts under an instruction count: `n` rounds
// that each walk PlainDate.add, PlainDate.until and since, PlainDateTime.add
// and until, Duration.add and negated, and Instant.add and until over 256
// values spread across four centuries. It reaches the epoch-day and civil
// conversions, the span balancing and the i64 sums whose overflow bounds
// src/analysis/bounds.ts proves, so a change to one of those proofs shows here as a
// count that holds or falls. Each fallible call returns a Result the walk unwraps with
// orReturn. It prints a sum of the answers.
import {
  Duration,
  durationOf,
  Instant,
  instantFrom,
  PlainDate,
  plainDateOf,
  PlainDateTime,
  plainDateTimeOf,
} from "nish/temporal"

/** How many distinct values each round walks. */
const VALUES: i32 = 256

/** The sum of `n` rounds' answers, or the first `RangeError`. */
const walk = (n: i32): Result<i64, string> => {
  const dates: PlainDate[] = []
  const dateTimes: PlainDateTime[] = []
  const instants: Instant[] = []
  const steps: Duration[] = []
  for (let i: i32 = 0; i < VALUES; i++) {
    dates.push(plainDateOf(1900 + ((i * 7) % 400), 1 + (i % 12), 1 + ((i * 13) % 28)).orReturn())
    dateTimes.push(
      plainDateTimeOf(
        1900 + ((i * 11) % 400),
        1 + (i % 12),
        1 + ((i * 5) % 28),
        i % 24,
        (i * 7) % 60,
        (i * 11) % 60
      ).orReturn()
    )
    instants.push(instantFrom(`${2000 + (i % 50)}-0${1 + (i % 9)}-1${i % 10}T0${i % 10}:30:00Z`).orReturn())
    const k: i64 = toI64(i)
    steps.push(durationOf(k % 3, k % 12, k % 5, k % 28, k % 24, k % 60, k % 60, (k * 37) % 1000).orReturn())
  }
  const hours: Duration = durationOf(0, 0, 0, 0, 36, 15, 30, 250).orReturn()
  let sum: i64 = 0
  for (let round: i32 = 0; round < n; round++) {
    let total: Duration = durationOf().orReturn()
    for (let i: i32 = 0; i < dates.length; i++) {
      const j: i32 = (i * 31 + round) % VALUES
      const d: PlainDate = dates[i].add(steps[j]).orReturn()
      sum += d.epochDay + d.until(dates[j]).orReturn().days + dates[j].since(d).orReturn().days
      const dt: PlainDateTime = dateTimes[i].add(steps[j]).orReturn()
      sum += dt.nanoOfDay + dt.until(dateTimes[j]).orReturn().hours
      const at: Instant = instants[i].add(hours).orReturn()
      sum += at.epochSeconds + at.until(instants[j]).orReturn().seconds
      total = total.add(hours).orReturn().negated()
    }
    sum += total.seconds + total.milliseconds
  }
  return Ok(sum)
}

export const main = (): i32 => {
  const n: i32 = 160 // bench:n
  const sum: Result<i64, string> = walk(n)
  if (!sum.ok) {
    console.log(sum.error)
    return 1
  }
  console.log(`${sum.value}`)
  return 0
}
