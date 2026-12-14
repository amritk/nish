// A file's owner and mode bits, and the user id they are compared with, are
// POSIX's: an x86_64-w64-windows-gnu build is refused at each call.
export const main = (): void => {
  const word = lstatOwnerModeSync("notes.txt").isOk()
  console.log(`${word} ${geteuid()}`)
}
