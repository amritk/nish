// NL2857 leads: a conditional whose two arms are one value decides nothing.
// The edit that writes the arm alone is offered for review, never applied by
// `--fix`, since one arm was likelier meant to be something else.
const sign = (n: i32): i32 => (n < 0 ? 1 : 1)

export const main = (): void => {
  console.log(`${sign(-2)}`)
}
