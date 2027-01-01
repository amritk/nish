import { openAgain, writeTo } from "./again"

export const viaReexport = (path: string): Result<void, i32> => {
  using file = openAgain(path).orReturn()
  return writeTo(file, "passed on")
}
