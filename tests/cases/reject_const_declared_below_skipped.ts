// Node would never evaluate `VERBOSE` here, but the rule is about where a
// constant stands, not about which operand runs.
const LOUD: boolean = false && VERBOSE
const VERBOSE: boolean = true

export const main = (): void => {
  console.log(`${LOUD}`)
}
