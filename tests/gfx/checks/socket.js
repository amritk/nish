// WP102 S3's checks: nish/page/gfx pumps the one WebSocket of a game that
// keeps nish/host/socket's storage. tests/gfx/start-socket.mjs runs startGfx
// over a stand-in game in a process of its own and prints what the game and
// a counting WebSocket saw; each wiring site in runtime/page-gfx.mjs then has
// a mutant that removes or moves it, and the run over that mutant must lose
// its answer. docs/security/host-socket.md cites each check by its exact
// name.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { writePage } from "./audio.js"

const SCRIPT = path.join(import.meta.dirname, "..", "start-socket.mjs")
const WANT = {
  first: "1:1",
  url: "wss://page.test/play",
  sent: [[9, 8, 7]],
  updates: 1,
  closes: [0, 1],
  failed: null,
}

// runtime/page-gfx.mjs with one wiring site edited, and the field of
// start-socket.mjs's answer the edit must move.
const MUTANTS = [
  {
    guard: "drops the attach when the layout has SOCKET_CTRL",
    was: "game.layout.SOCKET_CTRL === undefined ? null : attachSocket(game, options.socket)",
    to: "null",
    moves: "first",
  },
  {
    guard: "drops the page's socket option",
    was: "attachSocket(game, options.socket)",
    to: "attachSocket(game)",
    moves: "url",
  },
  {
    guard: "drops the loop's socket",
    was: "    hooks,\n    socket,\n",
    to: "    hooks,\n",
    moves: "first",
  },
  {
    guard: "drops the pump before a frame's steps",
    was: "        socket?.beforeStep();\n",
    to: "",
    moves: "first",
  },
  {
    guard: "moves the pump before a frame's steps to after its update",
    was: "        socket?.beforeStep();\n        for (let i = 0; i < steps; i++) {",
    to: "        for (let i = 0; i < steps; i++) {",
    also: ["        socket?.afterStep();\n", "        socket?.beforeStep();\n        socket?.afterStep();\n"],
    moves: "first",
  },
  {
    guard: "drops the pump after a frame's update",
    was: "        socket?.afterStep();\n",
    to: "",
    moves: "sent",
  },
  {
    guard: "moves the pump after a frame's update to before its steps",
    was: "        socket?.beforeStep();\n",
    to: "        socket?.beforeStep();\n        socket?.afterStep();\n",
    also: [
      "          game.update(sched.clock.frameMs / 1000);\n        }\n        socket?.afterStep();\n",
      "          game.update(sched.clock.frameMs / 1000);\n        }\n",
    ],
    moves: "sent",
  },
  {
    guard: "drops the close on stop",
    was: "    audio.close();\n    socket?.close();\n",
    to: "    audio.close();\n",
    moves: "closes",
  },
]

/** start-socket.mjs's JSON line over `args`, or null with why. */
const run = (args) => {
  const ran = spawnSync(process.execPath, [SCRIPT, ...args], { encoding: "utf8", timeout: 60000 })
  try {
    return { got: JSON.parse(ran.stdout.trim().split("\n").at(-1)), why: "" }
  } catch {
    return { got: null, why: `status ${ran.status}: ${ran.stdout}${ran.stderr}` }
  }
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b)

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ check, buildDir }) => {
  const real = run([])
  const got = real.got ?? {}
  const shown = real.got === null ? real.why : JSON.stringify(real.got)
  check(
    "gfx socket: startGfx acts on a game's connect request before its first step or update, with the page's socket option",
    got.failed === null && got.first === WANT.first && got.url === WANT.url,
    shown
  )
  check(
    "gfx socket: what a frame's update sends leaves in that frame",
    got.failed === null && got.updates === WANT.updates && same(got.sent, WANT.sent),
    shown
  )
  check(
    "gfx socket: stopping the game closes its socket",
    got.failed === null && same(got.closes, WANT.closes),
    shown
  )

  const dir = path.join(buildDir, "gfx-socket")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const base = writePage(dir, "page-none", [])
  const copy = base.file === null ? { got: null, why: base.why } : run([base.file])
  check(
    "gfx socket: the run over an unedited copy of page-gfx.mjs answers as the page itself does",
    copy.got !== null && same(copy.got, WANT),
    copy.got === null ? copy.why : JSON.stringify(copy.got)
  )
  MUTANTS.forEach((m, i) => {
    const page = writePage(dir, `page-${i}`, [[m.was, m.to], ...(m.also === undefined ? [] : [m.also])])
    const mutant = page.file === null ? { got: null, why: page.why } : run([page.file])
    // A kill is the named answer moving, not a script that could not run.
    check(
      `gfx socket: a page mutant that ${m.guard} loses the run's \`${m.moves}\``,
      mutant.got !== null && !same(mutant.got[m.moves], WANT[m.moves]),
      mutant.got === null ? mutant.why : JSON.stringify(mutant.got)
    )
  })
}
