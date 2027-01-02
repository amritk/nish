// Closes a writer a `Result` from another module carries.
import { openLog, writeTo } from "./open"

export const viaResult = (path: string): Result<void, i32> => {
  using file = openLog(path).orReturn()
  return writeTo(file, "result")
}
