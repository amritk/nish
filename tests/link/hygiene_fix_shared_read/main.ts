// `--fix` applies every fix of a round together, so a read survives a
// hygiene deletion only where it lies outside every deletion of the round.
// `a + 1` and `a + 2` hold `a`'s only reads between them, as `x = x` twice
// holds `x`'s: deleting both of either pair would trade them for NL2712, so
// all four deletions are offered for review and `--fix` applies none.
export const main = (): void => {
  const a: i32 = 1
  a + 1
  a + 2
  let x = 2
  x = x
  x = x
}
