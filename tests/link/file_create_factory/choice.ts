// Closes whichever of two writers a conditional opens.
import { openLog, openSure, writeTo } from "./open"

export const viaChoice = (path: string, sure: boolean): Result<void, i32> => {
  using file = sure ? openSure(path) : openLog(path).orReturn()
  return writeTo(file, sure ? "sure" : "tried")
}
