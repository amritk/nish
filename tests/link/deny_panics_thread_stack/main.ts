// `--deny-panics` refuses a `scopeWithStack` call: its join exits when the
// system cannot give a thread the stack it asks for, and no proof removes
// that (`panics_thread_stack` lists the site). The scope starts no task, so
// the call is the only site.
import { scopeWithStack } from "nish/threads"

export const main = (): i32 => {
  {
    using s = scopeWithStack(1024 * 1024)
  }
  return 0
}
