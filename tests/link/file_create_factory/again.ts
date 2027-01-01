// Passes `openLog`'s answer on, so the module that closes never names `open.ts`.
import { FileWriter } from "nish:fs"
import { openLog } from "./open"

export const openAgain = (path: string): Result<FileWriter, i32> => openLog(path)
