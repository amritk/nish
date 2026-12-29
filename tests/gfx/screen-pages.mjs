// Runs tests/gfx/screen-page.mjs over every page-gfx.mjs in argv, each in a
// process of its own, because a run replaces the globals of the one it is in.
// As many run at once as the machine has cores. Prints one JSON line: for each
// page, in argv's order, the answers it printed, or null and why.
import { spawn } from "node:child_process"
import os from "node:os"
import path from "node:path"

const script = path.join(import.meta.dirname, "screen-page.mjs")
const pages = process.argv.slice(2)

/** What screen-page.mjs answered over one page. */
const run = (page) =>
  new Promise((resolve) => {
    let out = ""
    let err = ""
    const child = spawn(process.execPath, [script, page], { stdio: ["ignore", "pipe", "pipe"], timeout: 30000 })
    child.stdout.setEncoding("utf8").on("data", (text) => {
      out += text
    })
    child.stderr.setEncoding("utf8").on("data", (text) => {
      err += text
    })
    child.on("error", (e) => resolve({ got: null, why: String(e) }))
    child.on("close", (code, signal) => {
      try {
        resolve({ got: JSON.parse(out.trim().split("\n").at(-1)), why: "" })
      } catch {
        resolve({ got: null, why: `status ${code ?? signal}: ${out}${err}` })
      }
    })
  })

const answers = []
let next = 0
const worker = async () => {
  while (next < pages.length) {
    const i = next++
    answers[i] = await run(pages[i])
  }
}
await Promise.all(Array.from({ length: os.availableParallelism() }, worker))
process.stdout.write(`${JSON.stringify(answers)}\n`)
