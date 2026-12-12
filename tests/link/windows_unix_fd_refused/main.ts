// Passing a descriptor or reading a peer's credentials over a Unix socket, and
// listening on one with a mode, are POSIX's: an x86_64-w64-windows-gnu build is
// refused at each of the four calls.
export const main = (): void => {
  const buf: u8[] = new Array<u8>(1)
  const got: i32[] = [0, 0, 0]
  const listener = unixListenMode("sock", 1, 0, 384)
  const sent = sendFd(listener, 0, buf, 0, 1)
  const read = recvFd(listener, buf, 0, 1, got)
  const peer = peerCredentials(listener, got)
  console.log(`${listener} ${sent} ${read} ${peer}`)
}
