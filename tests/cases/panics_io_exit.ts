// Panic sites: `readFileSync`, `writeFileSync` and `appendFileSync` answer a
// `Result` with the errno, as `crypto.getRandomValues` does, and
// `readFileSyncOrNull` answers null, so none of them is a site; only the
// string a read allocates is (`oom`).
const save = (path: string): Result<void, i32> => {
  writeFileSync(path, "one\n").orReturn()
  appendFileSync(path, "two\n").orReturn()
  return Ok()
}

const load = (path: string): string => readFileSync(path).unwrapOr("")

const tryLoad = (path: string): string => {
  const text = readFileSyncOrNull(path)
  if (text === null) {
    return ""
  }
  return text
}

const fill = (bytes: u8[]): boolean => crypto.getRandomValues(bytes).isOk()

export const main = (): number => {
  const path = "build/test/panics_io_exit.txt"
  if (save(path).isErr()) {
    return 1
  }
  console.log(load(path).length)
  console.log(tryLoad(path).length)
  const bytes: u8[] = [0, 0, 0, 0]
  console.log(fill(bytes))
  return 0
}
