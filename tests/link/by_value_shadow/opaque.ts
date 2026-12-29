// C's `struct ByValue`, whose fields C keeps: a pointer both ways.
declare class ByValue {}

declare function tmpfile(): ByValue | null
declare function fputc(c: i32, to: ByValue): i32
declare function ftell(of: ByValue): i64
declare function fclose(p: ByValue): i32

export const written = (): i64 => {
  const file = tmpfile()
  if (file === null) {
    return toI64(-1)
  }
  fputc(65, file)
  fputc(66, file)
  const at = ftell(file)
  fclose(file)
  return at
}
