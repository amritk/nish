// A module storage's length is a constant expression, so it too reads only
// what stands above it.
const slots = new Int32Array(SIZE * 2)
const SIZE: i32 = 4

export const main = (): void => {
  console.log(`${slots.length}`)
}
