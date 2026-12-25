// A constant table's elements are constant expressions, so they too read only
// what stands above them.
const OFFSETS: readonly i32[] = [0, -STEP]
const STEP: i32 = 4

export const main = (): void => {
  console.log(`${OFFSETS[1]}`)
}
