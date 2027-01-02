import { appendFileSync } from "nish:fs"
import { builder } from "nish:string"

const FLUSH: i32 = 65536

export const writeIndex = (path: string, names: readonly string[]): i32 => {
  const out = builder()
  for (const name of names) {
    out.append(`export * from "./${name}.js";\n`)
    if (out.length >= FLUSH) {
      const wrote = appendFileSync(path, out)
      if (wrote.isErr()) {
        return wrote.error
      }
      out.clear()
    }
  }
  const last = appendFileSync(path, out)
  return last.isErr() ? last.error : 0
}
