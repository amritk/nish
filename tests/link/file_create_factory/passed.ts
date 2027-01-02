// Closes a writer that passed through two modules' functions.
import { openAgain } from "./again"

export const viaPassed = (path: string): Result<void, i32> => {
  using file = openAgain(path).orReturn()
  return file.writeBytes([112, 97, 115, 115, 101, 100], 0, 6)
}
