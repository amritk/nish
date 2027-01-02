import { fileCreate } from "nish:fs"

/** Writes the first `end` bytes of `bytes` to a new file at `path`. */
export const save = (path: string, bytes: u8[], end: i32): Result<void, i32> => {
  using file = fileCreate(path).orReturn()
  return file.writeBytes(bytes, 0, end)
}
