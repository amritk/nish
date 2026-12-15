// The global `Temporal`, bound to nish/temporal with no import, and the same
// source run under Node's own Temporal (the emit-ts differential). Every call
// that can fail returns a `Result` in Nish where Node's Temporal throws, so
// only the calls that cannot fail are here; the rest are in
// tests/link/temporal_global.

/** A dotted type in a parameter: `Temporal.Instant` is the module's class. */
const order = (a: Temporal.Instant, b: Temporal.Instant): i32 => Temporal.Instant.compare(a, b)

export const main = (): void => {
  const now = Temporal.Now.instant()
  const same: Temporal.Instant = now
  console.log(`${order(now, same)}`)
  console.log(`${now.epochMilliseconds > 0}`)
}
