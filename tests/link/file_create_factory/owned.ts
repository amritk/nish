// Closes another module's class that owns the writer: this one never names it.
import { openOwned } from "./open"

export const viaOwner = (path: string): Result<void, i32> => {
  using log = openOwned(path, 7).orReturn()
  return log.put(`owner ${log.id}`)
}
