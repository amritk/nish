// The UTC Date of std/date.ts under an instruction count: `n` rounds that
// each build 256 dates with dateUTC from fields spread across four centuries,
// some carried past their range, then read each one's UTC fields back and
// write its toISOString. It reaches the day and time arithmetic, the civil
// date conversion and the padded text, so a change to one of them shows here
// as a count that moves. It prints a sum of the answers.
// biome-ignore lint/suspicious/noShadowRestrictedNames: std/date.ts's class is the Date this program counts
import { Date, dateUTC } from "nish/date"

/** How many distinct dates each round builds. */
const VALUES: i32 = 256

/** The sum of `n` rounds' fields and text lengths. */
const walk = (n: i32): f64 => {
  let sum: f64 = 0
  for (let round: i32 = 0; round < n; round++) {
    for (let i: i32 = 0; i < VALUES; i++) {
      const year: f64 = toF64(1800 + ((i * 7 + round) % 400))
      const month: f64 = toF64((i * 5) % 14)
      const day: f64 = toF64(1 + ((i * 13) % 31))
      const time: f64 = dateUTC(
        year,
        month,
        day,
        toF64(i % 25),
        toF64((i * 11) % 60),
        toF64((i * 17) % 60),
        toF64((i * 37) % 1000)
      )
      const d: Date = new Date(time)
      sum += d.getUTCFullYear() + d.getUTCMonth() + d.getUTCDate() + d.getUTCDay()
      sum += d.getUTCHours() + d.getUTCMinutes() + d.getUTCSeconds() + d.getUTCMilliseconds()
      sum += toF64(d.toISOString().length)
    }
  }
  return sum
}

export const main = (): i32 => {
  const n: i32 = 200 // bench:n
  console.log(`${walk(n)}`)
  return 0
}
