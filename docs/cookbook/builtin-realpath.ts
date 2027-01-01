export const main = (): i32 => {
  const root = realpathSync(".").unwrapOr(".")
  console.log(`resolved to ${root}`)
  return 0
}
