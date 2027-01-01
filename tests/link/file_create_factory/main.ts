// A module that closes a `FileWriter` another module's function opened: each
// import below is a module with one such `using`, so one that lost the close
// does not link. A descriptor is the lowest number free, so the number a fresh
// open answers is the same before and after only when every writer was closed.
import { viaBare } from "./bare"
import { viaChoice } from "./choice"
import { viaMove } from "./moved"
import { viaOwner } from "./owned"
import { viaReexport } from "./passed"
import { viaResult } from "./result"

const PATH: string = "build/test/file_create_factory.txt"

/** The descriptor the next open answers. */
const lowestFree = (): i32 => {
  const r = fileOpen("package.json")
  if (!r.ok) {
    return -r.error
  }
  const fd = r.value
  return fileClose(fd).ok ? fd : -1
}

const report = (wrote: Result<void, i32>, free: i32): void => {
  const text = readFileSync(PATH)
  const said = wrote.ok && text.ok ? text.value : "failed"
  console.log(`${said}: ${lowestFree() === free ? "closed" : "left open"}`)
}

export const main = (): i32 => {
  const free = lowestFree()
  report(viaResult(PATH), free)
  report(viaBare(PATH), free)
  report(viaOwner(PATH), free)
  report(viaChoice(PATH, true), free)
  report(viaChoice(PATH, false), free)
  report(viaMove(PATH), free)
  report(viaReexport(PATH), free)
  return 0
}
