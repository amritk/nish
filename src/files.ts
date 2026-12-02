// The compiler's own text writes. `src/` goes through `writeFileBytesSync`,
// the twin that answers a negative errno, rather than through
// `writeFileSync`: the seed's `writeFileSync` returns nothing and exits on
// failure, the current one answers a `Result`, and the rolling freeze lets
// `src/` spell only a call both accept. `writeFileBytesSync` opens the file
// as `writeFileSync` does (`O_TRUNC`, `O_NOFOLLOW`, mode 0644 less the umask)
// and works in the WASI build, which `writeFileSyncMode` does not.

/** `text`'s bytes: a Nish string's `charCodeAt` is its UTF-8 byte. */
const textBytes = (text: string): u8[] => {
  const bytes = new Array<u8>(text.length)
  for (let i = 0; i < text.length; i++) {
    bytes[i] = toU8(text.charCodeAt(i))
  }
  return bytes
}

/**
 * Write `text` to `path`, replacing what is there; on failure, report
 * `nish: cannot write <path>` and exit 1, as `writeFileSync` did.
 *
 * @param path the file to write; a symbolic link is refused
 * @param text what the file holds afterwards
 */
export const writeTextFile = (path: string, text: string): void => {
  if (writeFileBytesSync(path, textBytes(text)) < 0) {
    console.error(`nish: cannot write ${path}`)
    process.exit(1)
  }
}

/**
 * Add `text` to the end of `path`, creating it when missing; on failure,
 * report and exit as `writeTextFile` does. Reads the file and writes it
 * whole: the one caller appends a line per fault-eval answer.
 *
 * @param path the file to extend
 * @param text what is added at its end
 */
export const appendTextFile = (path: string, text: string): void => {
  const before = readFileSyncOrNull(path)
  writeTextFile(path, before === null ? text : before + text)
}
