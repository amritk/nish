// The close of a `FileWriter` is a symbol no object defines, so a header cannot
// hand one to a C host.
import { FileWriter, fileCreate } from "nish:fs"

export const openLog = (path: string): Result<FileWriter, i32> => fileCreate(path)

export const main = (): i32 => 0
