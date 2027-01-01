// A bounded wait's answer under `!`: it is compared with a member (NL2957).
import { readableWithin } from "nish:async"

export const main = async (): Promise<i32> => {
  const answer = await readableWithin(0, 5)
  console.log(`${!answer}`)
  return 0
};
