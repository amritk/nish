export const storeSecret = (path: string, secret: string): number => {
  const tmp = `${path}.tmp`
  const written = writeFileSync(tmp, secret, 0o600)
  if (written.isErr()) {
    unlinkSync(tmp).isOk()
    return -written.error
  }
  const moved = renameSync(tmp, path)
  return moved.isErr() ? -moved.error : 0
}

export const lock = (path: string): boolean => createFileSync(path, "", 0o600).isOk()

export const privateDir = (path: string): number => {
  const made = mkdirSyncMode(path, 0o700)
  return made.isErr() ? -made.error : 0
}
