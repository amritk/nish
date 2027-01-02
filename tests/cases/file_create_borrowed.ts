// A function that only borrows a `FileWriter` writes the file all the same: it
// neither opens nor closes one, so its `fs.write` is the method call's own.
import { FileWriter } from "nish:fs"
import { Builder } from "nish:string"

export const put = (file: FileWriter, text: Builder): Result<void, i32> => file.write(text)

export const putBytes = (file: FileWriter, bytes: u8[]): Result<void, i32> =>
  file.writeBytes(bytes, 0, toI32(bytes.length))
