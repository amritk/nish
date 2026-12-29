export const main = (): i32 => {
  const cc = getenv("CC")
  const compiler = cc === null ? "clang" : cc
  console.log(`building with ${compiler}`)
  return 0
}
