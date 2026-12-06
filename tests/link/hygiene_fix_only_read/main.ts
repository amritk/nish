// A hygiene deletion that would leave a local unread is a `review`, not a
// `fix`: `--fix` must leave a program that compiles. Here `a + 1;` and
// `b = b` hold the only reads of `a` and `b`, so deleting either would trade
// NL2713 or NL2714 for NL2712, an error with no fix of its own. `c = c` is
// not `c`'s only read, so its deletion is applied.
export const main = (): void => {
  const a = 1
  a + 1
  let b = 2
  b = b
  let c = 3
  c = c
  console.log(`${c}`)
}
