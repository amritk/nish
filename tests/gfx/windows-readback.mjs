// Runs the cross-linked gfx executables on a Windows runner. It compares
// triangle's readback line and every line of sprites-offscreen's output that
// the Linux checks compare (tests/gfx/checks/game.js), and runs clear.exe in a
// window. CI's `gfx (windows-latest, WARP)` job runs it under the runner's
// Node, on the .exe files the ubuntu `gfx windows cross-link` job built with
// `node tests/run.js "gfx windows"`:
//
//   node tests/gfx/windows-readback.mjs <dir holding triangle.exe, clear.exe, sprites-offscreen.exe>
//
// That job uploads this file and tests/gfx/sprite-pixels.mjs with the
// executables, and the Windows job runs them without a checkout: the tree
// holds paths Windows refuses (a `nul.ts`). So this file imports nothing but
// node: and sprite-pixels.mjs.
//
// A runner with no GPU still has DX12's WARP software adapter, so exit 77
// ("no adapter answered") fails here rather than skipping. No check reads which
// backend answered: the shim pins D3D12 on Windows, and these checks would
// pass on any backend that draws the same pixels. Exits 1 on any failed check.

import { spawnSync } from "node:child_process"
import path from "node:path"
import { SPRITE_FRAMES_LINE, SPRITE_PIXELS, SPRITE_WAIT_LINE } from "./sprite-pixels.mjs"

const dir = process.argv[2]
if (!dir) {
  console.error("usage: node tests/gfx/windows-readback.mjs <dir with the .exe files>")
  process.exit(2)
}

let failed = 0
const check = (name, ok, detail) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`)
  if (!ok) {
    failed++
    console.log(detail)
  }
}

/** Runs `name`.exe from `dir` with `args`, bounded to two minutes. */
const run = (name, args) =>
  spawnSync(path.join(dir, `${name}.exe`), args, { encoding: "utf8", timeout: 120_000 })

/** Everything a failed check needs to tell what the executable did. */
const shown = (r) =>
  `status ${r.status} signal ${r.signal}${r.error ? ` error ${r.error.message}` : ""}\n` +
  `stdout:\n${r.stdout ?? ""}\nstderr:\n${r.stderr ?? ""}`

const triangle = run("triangle", ["--offscreen"])
check(
  "gfx windows: triangle.exe --offscreen exits 0 and matches the reference pixels",
  triangle.status === 0 && triangle.stdout.split(/\r?\n/).includes("matches the reference pixels"),
  shown(triangle)
)

const sprites = run("sprites-offscreen", [])
check("gfx windows: sprites-offscreen.exe exits 0", sprites.status === 0, shown(sprites))
const lines = (sprites.stdout ?? "").split(/\r?\n/)
check(
  `gfx windows: sprites-offscreen.exe runs runApp on a fake 60 Hz clock to "${SPRITE_FRAMES_LINE}"`,
  lines.includes(SPRITE_FRAMES_LINE),
  shown(sprites)
)
check(
  `gfx windows: sprites-offscreen.exe runs runApp under GFX_RUN_WAIT_EVENTS to "${SPRITE_WAIT_LINE}"`,
  lines.includes(SPRITE_WAIT_LINE),
  shown(sprites)
)
for (const [name, , , want] of SPRITE_PIXELS) {
  check(
    `gfx windows: sprites-offscreen.exe draws its ${name} pixel ${want}`,
    lines.includes(`${name} ${want}`),
    shown(sprites)
  )
}

// examples/gfx/clear.ts prints its "presented" line whether or not a frame's
// acquire answered, so this proves the window opened, the surface was
// configured and the program exited 0, not that any frame reached the screen.
const clear = run("clear", [])
check(
  "gfx windows: clear.exe opens a window, configures its surface and exits 0",
  clear.status === 0 && /^presented \d+ frames$/m.test((clear.stdout ?? "").replace(/\r/g, "")),
  shown(clear)
)

console.log(failed === 0 ? "gfx windows readback: every check passed" : `gfx windows readback: ${failed} failed`)
process.exit(failed === 0 ? 0 : 1)
