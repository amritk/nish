// A negative literal under a u64 constant is refused as it is in a function
// body, never folded to 2^64 - 1.
const ALL: u64 = -1

export const main = (): void => {
  console.log(`${ALL}`)
}
