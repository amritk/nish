// `--deny fs.write` refuses a write through a handle the function was lent,
// though nothing here opens or closes a file.
import { FileWriter } from "nish:fs"
import { Builder } from "nish:string"

export const put = (file: FileWriter, text: Builder): Result<void, i32> => file.write(text)
