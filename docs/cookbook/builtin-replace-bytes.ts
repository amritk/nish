export const replace = (path: string, bytes: readonly u8[]): number => {
  const tmp = `${path}.tmp`
  const written = writeFileSync(tmp, bytes)
  if (written.isErr()) {
    unlinkSync(tmp)
    return -written.error
  }
  return renameSync(tmp, path)
}

export const echo = (bytes: readonly u8[]): number => writeBytes(bytes, 0, bytes.length)
