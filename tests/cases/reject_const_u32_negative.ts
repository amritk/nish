// A negative literal under an unsigned constant is refused as it is in a
// function body; `-(1)` negates a value and wraps instead.
const ALL: u32 = -1

export const main = (): void => {
  console.log(`${ALL}`)
}
