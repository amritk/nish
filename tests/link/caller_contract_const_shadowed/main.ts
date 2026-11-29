// A parameter that shadows a module constant (docs/LANGUAGE.md, "Panic
// sites"). `clip`'s guard `value > LIMIT` names its own parameter `LIMIT`, not
// the module `const` of 100, so the test compares two parameters, and the call
// `clip(50, 10)` makes it true: the `panic` stays its own and `--deny-panics`
// (`args`) refuses it. Read as the module constant, `50 > 100` would be false
// and the call would wrongly prove it.
const LIMIT: i32 = 100

const clip = (value: i32, LIMIT: i32): i32 => {
  if (value > LIMIT) {
    panic("clip: the value is above the limit")
  }
  return value
}

export const main = (): i32 => {
  console.log(`${clip(50, 10)} ${LIMIT}`)
  return 0
}
