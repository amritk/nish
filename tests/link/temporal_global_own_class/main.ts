// A module's own private class or interface keeps its name beside the global
// `Temporal`: `Duration` and `PlainDate` are this module's, and
// `Temporal.Duration` and `Temporal.PlainDate` are the library's.
class Duration {
  n: i32 = 7
}

interface PlainDate {
  label: string
}

const get = (d: Duration): i32 => d.n
const labelOf = (d: PlainDate): string => d.label

export const main = (): i32 => {
  const theirs = Temporal.Duration.from("PT1S")
  const date = Temporal.PlainDate.from("2024-02-28")
  if (!theirs.ok || !date.ok) {
    return 1
  }
  const own: PlainDate = { label: "own" }
  console.log(`${theirs.value.toString()} ${date.value.toString()}`)
  console.log(`${get(new Duration())} ${labelOf(own)}`)
  return 0
}
