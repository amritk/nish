// `readSignal` waits on POSIX signals, which Windows does not have: an
// x86_64-w64-windows-gnu build is refused at the call, not at the link.
export const main = (): void => {
  console.log(`${readSignal(3)}`)
}
