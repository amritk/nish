// Closes a class of its own that a writer opened elsewhere is moved into.
import { Log, openLog } from "./open"

export const viaMove = (path: string): Result<void, i32> => {
  using log = new Log(openLog(path).orReturn(), 8)
  return log.put(`moved ${log.id}`)
}
