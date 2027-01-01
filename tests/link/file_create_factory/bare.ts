// Closes a writer another module's function answers as it is.
import { openSure, writeTo } from "./open"

export const viaBare = (path: string): Result<void, i32> => {
  using file = openSure(path)
  return writeTo(file, "bare")
}
