// WP111 S15's table: a part pushed onto runtime/page-parts.mjs's `PARTS` is
// loaded, called and closed by startGfx with no edit to the page.
// tests/gfx/start-parts.mjs runs it in a process of its own; each answer then
// has a mutant of the page or of the table that must lose it.
// tests/gfx/start-game-parts.mjs runs startGame the same way, for the one path
// on which it closes the parts itself.
import fs from "node:fs"
import path from "node:path"
import { runScript, writePages } from "./audio.js"

const SCRIPT = path.join(import.meta.dirname, "..", "start-parts.mjs")
const GAME_SCRIPT = path.join(import.meta.dirname, "..", "start-game-parts.mjs")
const GAME_WANT = { log: ["make", "close made"], threw: "the page left" }
const UNLOADED =
  "nish/page: the `two` part did not load, which a module that keeps `TEST_two` needs: no such file"
const WANT = {
  made: ["one make first true", "two make second true", "start"],
  frame: [
    "one before made-one",
    "two before made-two",
    "step",
    "update",
    "one after made-one",
    "two after made-two",
    "draw",
  ],
  closed: ["two close made-two", "one close made-one"],
  unloaded: UNLOADED,
  unloadedLog: [],
  refused: "two refuses this module",
  refusedLog: ["one make first true", "one close made-one"],
  errors: [],
}

const CHECKS = [
  ["loads a part whose storage the module keeps, with its own option, and no other", ["made"]],
  ["calls each part before a frame's steps and after its update, in the table's order", ["frame", "errors"]],
  ["closes every part once when the game stops, last first", ["closed"]],
  ["names the part whose file did not load", ["unloaded", "unloadedLog"]],
  [
    "closes the parts made before one that refuses the module, and answers its error",
    ["refused", "refusedLog"],
  ],
]

const MUTANTS = [
  {
    source: "page-parts.mjs",
    guard: "loads every part, asked for or not",
    was: "PARTS.filter((part) => module.layout?.[part.key] !== undefined)",
    to: "PARTS.filter(() => true)",
    moves: "made",
  },
  {
    source: "page-parts.mjs",
    guard: "hands a part all the page's options",
    was: "(module, options[part.option])",
    to: "(module, options)",
    moves: "made",
  },
  {
    source: "page-parts.mjs",
    guard: "drops the call before the steps",
    was: "        part.beforeStep?.(value);\n",
    to: "",
    moves: "frame",
  },
  {
    source: "page-parts.mjs",
    guard: "drops the call after the update",
    was: "        part.afterStep?.(value);\n",
    to: "",
    moves: "frame",
  },
  {
    source: "page-parts.mjs",
    guard: "closes the parts first to last",
    was: "made.pop()",
    to: "made.shift()",
    moves: "closed",
  },
  {
    source: "page-parts.mjs",
    guard: "lets a failed import's own error out",
    was: "    return await part.load();\n",
    to: "    return part.load();\n",
    moves: "unloaded",
  },
  {
    source: "page-parts.mjs",
    guard: "leaves the parts already made open when one refuses",
    was: "  } catch (e) {\n    closeAll(made);\n",
    to: "  } catch (e) {\n",
    moves: "refusedLog",
  },
  {
    source: "page-gfx.mjs",
    guard: "drops the loop's parts",
    was: "    hooks,\n    parts,\n",
    to: "    hooks,\n",
    moves: "frame",
  },
  {
    source: "page-gfx.mjs",
    guard: "drops the close on stop",
    was: "    audio.close();\n    ending();\n",
    to: "    audio.close();\n",
    moves: "closed",
  },
]

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, buildDir }) => {
  const real = runScript(SCRIPT, [])
  for (const [what, fields] of CHECKS) {
    const lost = fields.filter((f) => !same(real.got?.[f], WANT[f]))
    check(
      `gfx parts: startGfx ${what}`,
      real.got !== null && lost.length === 0,
      real.got === null ? real.why : lost.map((f) => `${f}: ${JSON.stringify(real.got[f])}`).join("\n")
    )
  }

  const dir = path.join(buildDir, "gfx-parts")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  /** The run over a copy of the page's files, `edits` made to the one named `source`. */
  const runCopies = (name, source, edits) => {
    const page = writePages(dir, name, edits, source)
    return page.file === null
      ? { got: null, why: page.why }
      : runScript(SCRIPT, [page.file, path.join(dir, name, "page-parts.mjs")])
  }
  const copy = runCopies("none", "page-parts.mjs", [])
  check(
    "gfx parts: the run over unedited copies of the page and the table answers as they do",
    same(copy.got, WANT),
    copy.got === null ? copy.why : JSON.stringify(copy.got)
  )
  MUTANTS.forEach((m, i) => {
    const mutant = runCopies(String(i), m.source, [[m.was, m.to]])
    // A kill is the named answer moving, not a script that could not run.
    check(
      `gfx parts: a ${m.source} mutant that ${m.guard} loses the run's \`${m.moves}\``,
      mutant.got !== null && !same(mutant.got[m.moves], WANT[m.moves]),
      mutant.got === null ? mutant.why : JSON.stringify(mutant.got)
    )
  })

  /** startGame's run over a copy of the page's files with `edits` made to page-game.mjs. */
  const runGame = (name, edits) => {
    const { file, why } = writePages(dir, name, edits, "page-game.mjs")
    return file === null
      ? { got: null, why }
      : runScript(
          GAME_SCRIPT,
          ["page-game.mjs", "page-parts.mjs"].map((f) => path.join(dir, name, f))
        )
  }
  const left = runGame("game", [])
  check(
    "gfx parts: startGame closes the parts it made when it stops before the page runs, and answers why",
    same(left.got, GAME_WANT),
    left.got === null ? left.why : JSON.stringify(left.got)
  )
  const open = runGame("game-open", [["    parts.close();\n    throw e;\n", "    throw e;\n"]])
  check(
    "gfx parts: a page-game.mjs mutant that leaves the parts open after a failed start loses the run's `log`",
    open.got !== null && !same(open.got.log, GAME_WANT.log),
    open.got === null ? open.why : JSON.stringify(open.got)
  )
}
