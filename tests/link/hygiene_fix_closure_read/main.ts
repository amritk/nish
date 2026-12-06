// A closure's body is checked on its own, so its hygiene pass cannot see the
// other reads of a local of the function it is written in. Here `a | n` holds
// `a`'s only read: deleting it would trade NL2713 for NL2712, so the deletion
// is offered for review and `--fix` leaves it.
const apply = (f: (n: i32) => void): void => {
  f(1)
}

export const main = (): void => {
  const a: i32 = 1
  apply((n: i32): void => {
    a | n
  })
}
