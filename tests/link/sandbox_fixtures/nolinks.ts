// `fileOpenNoLinks` under `--sandbox`: tests/run.js runs `<exe> <path>` and
// reads whether the open was let through, or the errno it was refused with.
export const main = (): i32 => {
  const opened = fileOpenNoLinks(process.argv[1])
  if (!opened.ok) {
    console.log(`open: ${opened.error}`)
    return 0
  }
  console.log(`open: ok, a time ${fileMtime(opened.value).ok}`)
  return fileClose(opened.value).isOk() ? 0 : 1
}
