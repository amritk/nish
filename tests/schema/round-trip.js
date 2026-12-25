/**
 * The round trip of docs/wp62-json-schema-classes.md §8.1: a module
 * `nish schema` wrote, the schema `nish schema --emit-schema` writes from it,
 * and the module that schema is generated into. Read by `goldens.js` here and
 * by `tests/schema-corpus/corpus.js`.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"

/** The flags the second run repeats: they shape the module, and a schema cannot say them. */
const REPEATED = ["--exact-numbers", "--camel", "--coerce", "--presence", "--formats-as-tags", "--defs-only"]

/** What the header says of an OpenAPI document, whose schema holds only `$defs`. */
const OPENAPI = "\n// OpenAPI components: no class is the root\n"

/** The part of a module the round trip keeps: everything below its header. */
export const bodyOf = (module) => module.slice(module.indexOf("\n\n"))

/** The flags of `flags` that `module`'s schema is generated with again. */
const rerunFlags = (flags, module) => {
  const again = flags.filter((flag) => REPEATED.includes(flag))
  const unknown = flags.indexOf("--allow-unknown")
  if (unknown >= 0) {
    again.push("--allow-unknown", flags[unknown + 1])
  }
  if (module.slice(0, module.indexOf("\n\n") + 1).includes(OPENAPI)) {
    again.push("--defs-only")
  }
  return again
}

/** Run `nish schema` in `work`; its exit, stderr and the text of `out`, or null. */
const runIn = (nish, work, args, out) => {
  fs.rmSync(path.join(work, out), { force: true })
  const run = spawnSync(nish, ["schema", ...args, "-o", out], {
    cwd: work,
    encoding: "utf8",
    timeout: 60_000,
  })
  const file = path.join(work, out)
  return {
    status: run.status,
    stderr: run.stderr,
    text: fs.existsSync(file) ? fs.readFileSync(file, "utf8") : null,
  }
}

/** The schema of the module text `module`: `{ status, stderr, text }`. */
export const reverse = (nish, work, module) => {
  fs.writeFileSync(path.join(work, "reversed.ts"), module)
  return runIn(nish, work, ["--emit-schema", "reversed.ts"], "reversed.json")
}

/**
 * Round-trips `module`, which was written with `flags`, in the directory
 * `work`. Returns `{ schema, module, error }`: `error` is null when the module
 * generated from the reverse schema is `module` below the header and has that
 * same reverse schema, else what was not.
 */
export const roundTrip = ({ nish, work, module, flags }) => {
  const schema = reverse(nish, work, module)
  if (schema.status !== 0 || schema.stderr !== "" || schema.text === null) {
    return { schema: null, module: null, error: `--emit-schema exited ${schema.status}: ${schema.stderr}` }
  }
  const again = runIn(nish, work, ["reversed.json", ...rerunFlags(flags, module)], "again.ts")
  if (again.status !== 0 || again.text === null) {
    return {
      schema: schema.text,
      module: null,
      error: `its schema is refused, exit ${again.status}: ${again.stderr}`,
    }
  }
  if (bodyOf(again.text) !== bodyOf(module)) {
    const now = bodyOf(again.text).split("\n")
    const was = bodyOf(module).split("\n")
    const line = was.findIndex((text, i) => text !== now[i])
    return {
      schema: schema.text,
      module: again.text,
      error: `the module of its schema differs\n  was: ${was[line] ?? "(end)"}\n  now: ${now[line] ?? "(end)"}`,
    }
  }
  const second = reverse(nish, work, again.text)
  return {
    schema: schema.text,
    module: again.text,
    error: second.text === schema.text ? null : "the schema of the regenerated module is another one",
  }
}
