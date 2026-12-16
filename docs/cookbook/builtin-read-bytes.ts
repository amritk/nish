export const keyLength = (path: string): number => {
  const der = readBytesSync(path)
  if (der.isErr()) {
    return -1
  }
  return der.value.length
}
