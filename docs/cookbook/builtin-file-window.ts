export const main = (): number => {
  const opened = fileOpen("big.log")
  if (opened.isErr()) {
    return 1
  }
  const fd = opened.value
  const size = fileSize(fd).unwrapOr(toI64(-1))
  const buf: u8[] = new Array<u8>(4096)
  let pos: i64 = toI64(0)
  let n = fileReadAt(fd, buf, 0, buf.length, pos).unwrapOr(0)
  while (n > 0) {
    pos = pos + toI64(n)
    n = fileReadAt(fd, buf, 0, buf.length, pos).unwrapOr(0)
  }
  fileClose(fd).isOk()
  return pos === size ? 0 : 2
}
