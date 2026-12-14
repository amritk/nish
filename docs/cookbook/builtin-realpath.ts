export const main = (): number => {
  const root = realpathSync(".").unwrapOr(".")
  console.log(`resolved to ${root}`)
  return 0
}
