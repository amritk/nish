// The compiler's own text writes: `writeFileSync`'s `Result`, with a failure
// reported and turned into exit 1 here, where `src/` once relied on the
// builtin exiting.

/**
 * Write `text` to `path`, replacing what is there; on failure, report
 * `nish: cannot write <path>` and exit 1, as `writeFileSync` did.
 *
 * @param path the file to write; a symbolic link is refused
 * @param text what the file holds afterwards
 */
export const writeTextFile = (path: string, text: string): void => {
  if (writeFileSync(path, text).isErr()) {
    process.exit(cannotWrite(path))
  }
}

/**
 * Report that `path` could not be written, and answer the exit status.
 *
 * The message and the exit stay in two functions, as `internalError` keeps
 * them: `console.error` followed by a literal `process.exit(1)` is the IR
 * shape of a panic tail, and the `--emit-panics` oracle reads it as one.
 *
 * @param path the file that could not be written
 * @returns 1, the status `writeFileSync` exited with
 */
const cannotWrite = (path: string): i32 => {
  console.error(`nish: cannot write ${path}`)
  return 1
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
  writeTextFile(path, readFileSync(path).unwrapOr("") + text)
}

/**
 * The canonical absolute form of `path`, or null when it cannot be resolved:
 * `realpathSyncResult` with its errno dropped, for callers that only ask
 * whether the path is there.
 *
 * @param path the path to resolve
 * @returns the resolved path, or null when `realpath` failed
 */
export const realPath = (path: string): string | null => {
  const r = realpathSyncResult(path)
  return r.isOk() ? r.value : null
}
