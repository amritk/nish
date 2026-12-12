import { signalFd } from "nish:process"

// `signalFd` reaches POSIX signals, which Windows does not have: an
// x86_64-w64-windows-gnu build is refused at the call, with the chain from
// `main` that reaches it.
const watch = (): i32 => signalFd()

export const main = (): void => {
  console.log(`${watch()}`)
}
