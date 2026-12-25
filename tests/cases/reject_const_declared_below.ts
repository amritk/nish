// Under Node a constant's initialiser runs where it stands, so reading one
// further down the file throws as the module loads. `LAST` is reported once,
// though two constants read it.
const COUNT: i32 = LAST + 1
const TWICE: i32 = (LAST + LAST) * 2
const LAST: i32 = 7

export const main = (): void => {
  console.log(`${COUNT} ${TWICE}`)
}
