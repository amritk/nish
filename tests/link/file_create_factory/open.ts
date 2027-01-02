// Opens every handle the other modules close: none of them calls `fileCreate`.
import { FileWriter, fileCreate } from "nish:fs"
import { builder } from "nish:string"

export const writeTo = (file: FileWriter, text: string): Result<void, i32> => {
  const out = builder()
  out.append(text)
  return file.write(out)
}

export const openLog = (path: string): Result<FileWriter, i32> => fileCreate(path)

export const openSure = (path: string): FileWriter => fileCreate(path).expect("a file")

/** A class that owns the writer, which its own close therefore ends. */
export class Log {
  readonly file: FileWriter
  readonly id: i32
  constructor(file: FileWriter, id: i32) {
    this.file = file
    this.id = id
  }
  put(text: string): Result<void, i32> {
    return writeTo(this.file, text)
  }
  [Symbol.dispose](): void {}
}

export const openOwned = (path: string, id: i32): Result<Log, i32> => {
  return Ok(new Log(fileCreate(path).orReturn(), id))
}
