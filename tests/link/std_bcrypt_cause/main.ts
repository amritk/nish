// WP67 S5: `bcryptVerifyN` answers a malformed lane's own parse error,
// prefixed with the lane, rather than folding a second string around it;
// kept as a cause, `errorChain` prints it as one link under the caller's.
import { secret, wipe } from "nish:secret"
import { bcryptVerifyN } from "nish/crypto/bcrypt"

enum AppCode { Login = "LOGIN" }

export const main = (): i32 => {
  const good = "$2b$04$abcdefghijklmnopqrstuuvJ2H3o5fbcwD2D1YqC3Fqm9oD1QhRZe"
  const a: u8[] = [97]
  const b: u8[] = [98]
  const sa = secret(a)
  const sb = secret(b)
  const r = bcryptVerifyN(sa, sb, null, null, null, null, [good, "$2b$04$short", "", "", "", ""])
  wipe(sa)
  wipe(sb)
  if (r.isOk()) {
    return 1
  }
  console.log(r.error)
  const e = new Error("login check failed", { cause: r.error })
  const lines = errorChain(e)
  for (let i = 0; i < lines.length; i++) {
    console.log(lines[i])
  }
  const f = Failure.from(r.error, AppCode.Login, "login check failed")
  return errorChain(f).length === 2 ? 0 : 3
}
