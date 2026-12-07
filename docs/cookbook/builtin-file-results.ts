export const copyBytes = (from: string, to: string): i32 => {
  const r = readBytesSync(from)
  if (!r.ok) {
    return r.error
  }
  const w = writeFileSync(to, r.value)
  return w.ok ? 0 : w.error
}

export const storeSecret = (path: string, secret: string): boolean => writeFileSync(path, secret, 0o600).ok

export const lock = (path: string): i32 => {
  const r = createFileSync(path, "", 0o600)
  return r.ok ? 0 : r.error
}
