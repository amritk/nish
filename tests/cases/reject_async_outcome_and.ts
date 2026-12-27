// A bounded wait's answer as an operand of `&&`: it is compared with a member (NL2952).
import { readableWithin } from "nish:async"

export async function main(): Promise<i32> {
  const answer = await readableWithin(0, 5)
  console.log(`${true && answer}`)
  return 0
}
