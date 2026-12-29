export const replace = (path: string, bytes: readonly u8[]): i32 => {
  const tmp = `${path}.tmp`
  const written = writeFileSync(tmp, bytes)
  if (written.isErr()) {
    unlinkSync(tmp).isOk()
    return -written.error
  }
  const moved = renameSync(tmp, path)
  return moved.isErr() ? -moved.error : 0
}

export const echo = (bytes: readonly u8[]): i32 => writeBytes(bytes, 0, bytes.length)
