// `writeBytes` past the end of its array stops the program before a byte goes
// out. The range is an argument's, so the compiler cannot answer for it, and
// `--allow-panics` leaves the check to the run.
import { fileCreate } from "nish:fs"

const save = (path: string, bytes: u8[], end: i32): Result<void, i32> => {
  using file = fileCreate(path).orReturn()
  return file.writeBytes(bytes, 0, end)
}

export const main = (): i32 => {
  const bytes: u8[] = [111, 107, 10]
  console.log(save("build/test/file_create_range.txt", bytes, 3).ok ? "in range" : "failed")
  console.log(save("build/test/file_create_range.txt", bytes, 4).ok ? "past the end" : "failed")
  return 0
}
