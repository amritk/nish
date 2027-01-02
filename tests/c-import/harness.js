// What `build.js` and `refusals.js` share: packages written to a scratch
// directory, and the compiler run in one.
//
//   node tests/c-import/<check>.js [--nish <binary>]
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const here = path.dirname(fileURLToPath(import.meta.url))
export const root = path.join(here, "..", "..")
const named = process.argv.indexOf("--nish")
const NISH = path.resolve(named === -1 ? path.join(root, "build", "nish-test") : process.argv[named + 1])
export const work = fs.mkdtempSync(path.join(os.tmpdir(), "nish-c-build-"))

let failures = 0
export const check = (name, pass, seen) => {
  console.log(`${pass ? "ok" : "FAIL"} ${name}`)
  if (!pass) {
    failures++
    console.log(seen)
  }
}

/** Writes `files`, a text or a JSON value per path, into the package `name`. */
export const packageOf = (name, files) => {
  const dir = path.join(work, name)
  for (const [file, body] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(dir, file)), { recursive: true })
    fs.writeFileSync(path.join(dir, file), typeof body === "string" ? body : JSON.stringify(body))
  }
  return dir
}

export const env = { ...process.env, HOME: path.join(work, "home"), XDG_CACHE_HOME: path.join(work, "cache") }

export const nish = (dir, args, extra = {}) =>
  spawnSync(NISH, args, { cwd: dir, encoding: "utf8", env: { ...env, ...extra }, timeout: 180_000 })

export const shown = (ran) => `exit ${ran.status}\n${ran.stdout}${ran.stderr}`

export const one = (header, more = {}) => ({
  "package.json": { name: "one", nish: { cImports: { one: { header: "c/one.h", ...more } } } },
  "c/one.h": header,
  "main.ts": `import { ONE } from "c:one"\n\nexport const main = (): i32 => {\n  console.log(ONE)\n  return 0\n}\n`,
})

/** Removes the scratch packages and ends the process: 1 when a check failed. */
export const finish = () => {
  fs.rmSync(work, { recursive: true, force: true })
  process.exit(failures === 0 ? 0 : 1)
}
