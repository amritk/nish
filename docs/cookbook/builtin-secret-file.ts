export const storeSecret = (path: string, secret: string): number => {
  const tmp = `${path}.tmp`
  const written = writeFileSync(tmp, secret, 0o600)
  if (written.isErr()) {
    unlinkSync(tmp)
    return -written.error
  }
  return renameSync(tmp, path)
}

export const lock = (path: string): boolean => createFileSync(path, "", 0o600).isOk()

export const privateDir = (path: string): number => mkdirSyncMode(path, 0o700)
