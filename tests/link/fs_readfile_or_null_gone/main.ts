// `readFileSyncOrNull` is gone: `readFileSync`'s `Result` is the one file
// read, and the old name is an unknown function like any other.
export const main = (): i32 => {
  console.log(readFileSyncOrNull("x") === null ? "a" : "b")
  return 0
}
