export const keyLength = (path: string): i32 => {
  const der = readBytesSync(path)
  if (der.isErr()) {
    return -1
  }
  return der.value.length
}
