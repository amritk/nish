// Panic sites: `readFileSync`, `writeFileSync` and `appendFileSync` exit
// inside the runtime when the file cannot be read or written;
// `readFileSyncOrNull` answers null instead, and `crypto.getRandomValues`
// answers a `Result`, so neither is a site.
const save = (path: string): void => {
  writeFileSync(path, "one\n")
  appendFileSync(path, "two\n")
}

const load = (path: string): string => readFileSync(path)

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
  save(path)
  console.log(load(path).length)
  console.log(tryLoad(path).length)
  const bytes: u8[] = [0, 0, 0, 0]
  console.log(fill(bytes))
  return 0
}
