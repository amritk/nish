// WP99 S7: `CVarArg` and `CFormat` on a local, which no signature
// reads: a body is checked only when every signature is right.
export const main = (): i32 => {
  const kept: CVarArg[] = []
  const format: CFormat<"printf"> = "%d"
  return 0
}
