// WP67 S5: a bcrypt parse error has no lower failure to keep, so it gets no
// cause. Its message is built once, where the parser finds the problem, with
// the batch lane in it, and each caller passes that `Err` up whole: a
// caller that prefixed it again would print `bcrypt: ` twice below.
import { secret, wipe } from "nish:secret"
import { bcryptVerify, bcryptVerifyN } from "nish/crypto/bcrypt"

export const main = (): i32 => {
  const good = "$2b$04$abcdefghijklmnopqrstuuvJ2H3o5fbcwD2D1YqC3Fqm9oD1QhRZe"
  const badCost = "$2b$99$abcdefghijklmnopqrstuuvJ2H3o5fbcwD2D1YqC3Fqm9oD1QhRZe"
  const a: u8[] = [97]
  const b: u8[] = [98]
  const sa = secret(a)
  const sb = secret(b)
  const one = bcryptVerify(sa, badCost)
  const short = bcryptVerifyN(sa, sb, null, null, null, null, [good, "$2b$04$short", "", "", "", ""])
  const lane = bcryptVerifyN(sa, sb, null, null, null, null, [good, badCost, "", "", "", ""])
  wipe(sa)
  wipe(sb)
  if (one.isOk() || short.isOk() || lane.isOk()) {
    return 1
  }
  console.log(one.error)
  console.log(short.error)
  console.log(lane.error)
  return 0
}
