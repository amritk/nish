// A bare literal does not take a narrow or unsigned element type: a sum of
// bytes in a `u8` would wrap where Node's does not.
export const main = (): number => {
  const bytes: u8[] = [200, 100]
  return bytes.reduce((sum, x) => sum + x, 0)
}
