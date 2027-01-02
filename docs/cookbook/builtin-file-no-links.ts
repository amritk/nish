export const main = (): i32 => {
  const opened = fileOpenNoLinks("big.log")
  if (opened.isErr()) {
    return 1
  }
  const fd = opened.value
  const changed = fileMtime(fd)
  fileClose(fd).isOk()
  return changed.isOk() ? 0 : 2
}
