/**
 * The part of a pull request's description that a machine writes: what is
 * proven about the change, what is only tested, and every line nothing covers.
 * `docs/pr-descriptions.md` says how to read it.
 *
 * It stands at the top, under one line of plain text that says what the change is
 * for, so that nothing in the description can hide it.
 *
 * A reviewer can trust the block only because CI builds it again from the same
 * commits and compares every byte, so nothing here depends on the machine, the
 * directory or the day.
 *
 * Exits 1 when the pull request needs a change, and 2 when a tool failed.
 */
import { spawnSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { parseArgs } from "node:util"
import { plainIntent, readBody, replaceBlock } from "./pr-block/body.mjs"
import { buildBlock, needsClaims } from "./pr-block/build.mjs"
import { headCommit } from "./pr-block/git.mjs"
import { Refusal } from "./pr-block/text.mjs"

const USAGE = `usage: node scripts/pr-block.mjs [--base REF] --intent "…"   prints the block
       node scripts/pr-block.mjs [--base REF] --pr N          writes the block into that pull request, below its "Intent:" line
       node scripts/pr-block.mjs [--base REF] --check FILE [--pr N]   checks the block in a body
       node scripts/pr-block.mjs [--base REF] --needs         says whether the block needs the compiler and vector`

const DEFAULT_BASE = "origin/main"
const ROOT = process.cwd()

const gh = (...args) => {
  const { status, stdout, stderr, error } = spawnSync("gh", ["api", ...args], {
    cwd: ROOT,
    encoding: "utf8",
    maxBuffer: 2 ** 26,
  })
  if (error !== undefined || status !== 0) {
    throw new Error(`gh api ${args[0]} failed: ${error?.message ?? stderr.trim()}`)
  }
  return JSON.parse(stdout)
}

const writeToPull = async (number, givenBase) => {
  const url = `repos/{owner}/{repo}/pulls/${number}`
  const pull = gh(url)
  const head = headCommit(ROOT)
  if (pull.head.sha !== head) {
    throw new Refusal(
      `pull request ${number} is at ${pull.head.sha} and this tree at ${head}: push or pull first`
    )
  }
  const old = pull.body ?? ""
  const { intent } = readBody(old)
  const block = await buildBlock({ root: ROOT, base: givenBase ?? `origin/${pull.base.ref}`, intent })
  const body = replaceBlock(old, block)
  readBody(body)
  if (body === old.replaceAll("\r\n", "\n")) {
    console.log(`the block in pull request ${number} is up to date`)
    return
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "nish-pr-body-"))
  try {
    const file = path.join(dir, "body.md")
    fs.writeFileSync(file, body)
    gh(url, "-X", "PATCH", "-F", `body=@${file}`)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
  console.log(`wrote the block into pull request ${number}`)
}

const firstDifference = (found, expected) => {
  const [a, b] = [found.split("\n"), expected.split("\n")]
  const differing = b.findIndex((line, j) => line !== a[j])
  const i = differing === -1 ? b.length : differing
  const show = (line) => (line === undefined ? "nothing" : JSON.stringify(line))
  return `line ${i + 1} of the block is ${show(a[i])}\n  and should be ${show(b[i])}`
}

const check = async (file, base) => {
  const { intent, block } = readBody(fs.readFileSync(file, "utf8"))
  if (block === undefined) {
    throw new Refusal("the body has no block")
  }
  const expected = await buildBlock({ root: ROOT, base, intent })
  if (block !== expected) {
    throw new Refusal(`the block is not the one this change gives: ${firstDifference(block, expected)}`)
  }
  console.log("the block is the one this change gives")
}

const readOptions = () => {
  try {
    const { values } = parseArgs({
      options: {
        base: { type: "string" },
        intent: { type: "string" },
        pr: { type: "string" },
        check: { type: "string" },
        needs: { type: "boolean" },
      },
    })
    const { intent, pr, check: file, needs } = values
    // `--check` takes the number as well, to name it in the command that fixes the body.
    const modes = [intent, file, needs, file === undefined ? pr : undefined]
    const isOneMode = modes.filter((mode) => mode !== undefined).length === 1
    if (isOneMode && intent?.trim() !== "" && (pr === undefined || /^[1-9]\d*$/.test(pr))) {
      return values
    }
  } catch (error) {
    throw new Error(`${error.message}\n${USAGE}`)
  }
  throw new Error(USAGE)
}

const main = async () => {
  const { base, intent, pr, check: file, needs } = readOptions()
  if (needs) {
    console.log(`claims=${needsClaims(ROOT, base ?? DEFAULT_BASE)}`)
  } else if (file !== undefined) {
    try {
      await check(file, base ?? DEFAULT_BASE)
    } catch (error) {
      if (error instanceof Refusal) {
        error.message += `\n\nTo fix it, push your commits and run: node scripts/pr-block.mjs --pr ${pr ?? "<number>"}`
      }
      throw error
    }
  } else if (pr !== undefined) {
    await writeToPull(pr, base)
  } else {
    console.log(await buildBlock({ root: ROOT, base: base ?? DEFAULT_BASE, intent: plainIntent(intent) }))
  }
}

try {
  await main()
} catch (error) {
  console.error(`pr-block: ${error.message}`)
  process.exitCode = error instanceof Refusal ? 1 : 2
}
