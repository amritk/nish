// Rebuilds the zoneinfo tests/link/std_temporal_zoned reads, from zones.zi, an
// excerpt of IANA tzdata: `node tests/link/std_temporal_zoned/regen.mjs`.
// `--from <tzdata.zi>` first rewrites zones.zi from a whole tzdata.zi (Debian
// and Ubuntu ship one in /usr/share/zoneinfo), keeping the zones in ZONES and
// the rules they name; its `# version` line is the pin. `--check` builds into
// a temporary directory and fails when any file differs from the committed
// zoneinfo/. zic writes the files, so a zic whose output differs (another
// version, another default `-b`) shows here rather than in the program's run.
//
// tests/run.js runs the case's program again with TZDIR set to zoneinfo/, so
// its answers come from these files and not from the machine's tzdata.
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fileURLToPath } from "node:url"

const here = path.dirname(fileURLToPath(import.meta.url))
const args = process.argv.slice(2)
const checking = args.includes("--check")
const from = args.includes("--from") ? args[args.indexOf("--from") + 1] : null

/** The zones the vectors read; every other zone is left out of zones.zi. */
const ZONES = [
  "America/New_York",
  "America/Sao_Paulo",
  "Asia/Kolkata",
  "Australia/Lord_Howe",
  "Australia/Sydney",
  "Europe/Berlin",
]

/** Runs `cmd` and returns its stdout; throws when it cannot start (naming the error code, `ENOENT` for a missing `cmd`) or exits nonzero. */
const run = (cmd, argv) => {
  const r = spawnSync(cmd, argv, { encoding: "utf8" })
  if (r.error !== undefined) {
    throw new Error(`${cmd} ${argv.join(" ")}: ${r.error.code ?? r.error.message}`)
  }
  if (r.status !== 0) {
    throw new Error(`${cmd} ${argv.join(" ")}: ${r.stderr}`)
  }
  return r.stdout
}

/**
 * The zones of ZONES and the rules they name, cut from a tzdata.zi's text:
 * its leading comment lines, each `R` line of a named rule, and each `Z` block.
 */
const excerpt = (text) => {
  const lines = text.split("\n")
  const head = lines.filter((l, i) => l.startsWith("#") && lines.slice(0, i).every((p) => p.startsWith("#")))
  const zones = []
  const rules = new Set()
  for (let i = 0; i < lines.length; i++) {
    const f = lines[i].split(/\s+/)
    if (f[0] !== "Z" || !ZONES.includes(f[1])) {
      continue
    }
    const block = [lines[i]]
    const rule = (fields) => {
      if (/^[A-Za-z]/.test(fields[0])) {
        rules.add(fields[0])
      }
    }
    rule(f.slice(3))
    while (i + 1 < lines.length && !/^[A-Z] /.test(lines[i + 1]) && lines[i + 1].length > 0) {
      i++
      block.push(lines[i])
      rule(lines[i].split(/\s+/).slice(1))
    }
    zones.push(block.join("\n"))
  }
  if (zones.length !== ZONES.length) {
    throw new Error(`found ${zones.length} of the ${ZONES.length} zones`)
  }
  const ruleLines = lines.filter((l) => l.startsWith("R ") && rules.has(l.split(/\s+/)[1]))
  return `${[...head, ...ruleLines, ...zones].join("\n")}\n`
}

if (from !== null) {
  fs.writeFileSync(path.join(here, "zones.zi"), excerpt(fs.readFileSync(from, "utf8")))
}

const target = checking ? fs.mkdtempSync(path.join(os.tmpdir(), "zoned-")) : path.join(here, "zoneinfo")
if (!checking) {
  fs.rmSync(target, { recursive: true, force: true })
}
run("zic", ["-b", "slim", "-d", target, path.join(here, "zones.zi")])

/** Every file under `dir`, as paths relative to it. */
const files = (dir) =>
  fs
    .readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((e) => e.isFile())
    .map((e) => path.relative(dir, path.join(e.parentPath, e.name)))
    .sort()

if (checking) {
  const committed = path.join(here, "zoneinfo")
  const want = files(committed)
  const got = files(target)
  const differ = got.filter((f) => !want.includes(f) || !fs.readFileSync(path.join(target, f)).equals(fs.readFileSync(path.join(committed, f))))
  const missing = want.filter((f) => !got.includes(f))
  fs.rmSync(target, { recursive: true, force: true })
  if (differ.length > 0 || missing.length > 0) {
    console.error(`zoneinfo differs from what zic builds: ${[...differ, ...missing].join(", ")}`)
    process.exit(1)
  }
  console.log(`zoneinfo matches zones.zi (${got.length} files)`)
} else {
  console.log(`wrote ${files(target).length} files to ${path.relative(process.cwd(), target)}`)
}
