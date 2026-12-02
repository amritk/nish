// An Instant is made from epoch milliseconds, not with `new` and nanoseconds.
export const main = (): void => {
  const i = new Temporal.Instant(0)
  console.log(i.toString())
}
