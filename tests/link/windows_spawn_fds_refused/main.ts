// `spawnWithFds` hands a child descriptors the program holds, which a Windows
// process cannot be given: an x86_64-w64-windows-gnu build is refused at the call.
export const main = (): void => {
  const fds: i32[] = [0, 1, 2]
  console.log(`${spawnWithFds(["true"], fds)}`)
}
