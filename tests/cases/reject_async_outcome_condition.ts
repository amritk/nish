// A bounded wait's answer as a condition: every member would be one meaning, so it is compared (NL2957).
import { readableWithin } from "nish:async"

export const main = async (): Promise<i32> => {
  const answer = await readableWithin(0, 5)
  if (answer) {
    console.log("ready")
  }
  return 0
};
