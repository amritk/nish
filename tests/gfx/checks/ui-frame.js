// WP92 S14: bench/ui-frame's scene, which docs/BENCHMARKS.md times, takes at most three
// draw calls a frame, and a frame stops growing what it is drawn from. It runs no window
// and needs no GPU adapter.
//
// An array of Nish does not say how much room it has, so growth is the most memory the
// process held: 500 rounds of every kind of frame may hold no more than 100 did, but for
// SLACK. Each of MUTANTS edits a copy of std/, and has to break the one or the other.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { withAllowPanics } from "../../allow-panics.js"

const MOST_DRAWS = 3
const WARM = 100
const LONG = 500
const SLACK_KB = 2048

const MUTANTS = [
  {
    what: "what a node draws now is put after the old in the display list, and the old is never dropped",
    file: "std/ui/paint.ts",
    edits: [
      ["const WASTE: i32 = 64\n", "const WASTE: i32 = 2000000000\n"],
      ["const WASTE_BYTES: i32 = 1024\n", "const WASTE_BYTES: i32 = 2000000000\n"],
      ["if (count <= this.word(id, ROOM) && byteCount", "if (count < 0 && byteCount"],
    ],
    isBroken: (long, warm) => long.held > warm.held + SLACK_KB,
  },
  {
    what: "a draw call ends after 1,000 quads",
    file: "std/ui/paint-gpu.ts",
    edits: [
      [
        "    this.quads = n + 1\n",
        "    this.quads = n + 1\n    if (n % 1000 === 999) {\n      this.closeBatch()\n    }\n",
      ],
    ],
    isBroken: (long) => long.draws > MOST_DRAWS,
  },
]

/** A root for the compiler in `to`: this checkout's, with `file` edited. Says why not, or "". */
const mutate = (root, nish, to, { file, edits }) => {
  let text = fs.readFileSync(path.join(root, file), "utf8")
  for (const [was, now] of edits) {
    if (text.split(was).length !== 2) {
      return `${JSON.stringify(was)} is not in ${file} exactly once`
    }
    text = text.replace(was, () => now)
  }
  fs.mkdirSync(path.join(to, "build"), { recursive: true })
  fs.cpSync(path.join(root, "std"), path.join(to, "std"), { recursive: true })
  fs.writeFileSync(path.join(to, file), text)
  // The compiler looks for std/ and runtime/ from where its own file is.
  fs.copyFileSync(fs.realpathSync(nish), path.join(to, "build/nish"))
  for (const name of ["runtime", "scripts", "package.json"]) {
    fs.symlinkSync(path.join(root, name), path.join(to, name))
  }
  return ""
}

// biome-ignore lint/style/noDefaultExport: tests/gfx.js calls each checks module's default export.
export default ({ root, nish, buildDir, check, skip, shown }) => {
  if (process.platform !== "linux") {
    skip("ui-frame: bench/rss.c reads the memory a program held in kilobytes, as Linux gives it")
    return
  }
  const dir = path.join(buildDir, "ui-frame")
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })
  const rss = path.join(dir, "rss")
  const built = spawnSync("clang", ["-O1", path.join(root, "bench/rss.c"), "-o", rss], {
    encoding: "utf8",
    timeout: 120_000,
  })
  check("ui-frame: bench/rss.c compiles", built.status === 0, shown(built))
  if (built.status !== 0) {
    return
  }
  const font = path.join(root, "tests/fonts/roboto-subset.ttf")
  const places = [dir, ...MUTANTS.map((_, i) => path.join(dir, `mutant-${i}`))]
  const compilers = [nish, ...places.slice(1).map((to) => path.join(to, "build/nish"))]
  const whys = ["", ...MUTANTS.map((mutant, i) => mutate(root, nish, places[i + 1], mutant))]

  // Each build and its runs are one job, and the jobs are run side by side.
  const script = [
    '"$2" $3 -o "$1/ll/" --profile speed --link "$1/scene" > "$1/log" 2>&1 || exit 0',
    `for n in ${WARM} ${LONG}; do "$1/scene" "$0" $n > "$1/out-$n" 2>> "$1/log" && "$4" "$1/scene" "$0" $n > "$1/held-$n" 2>> "$1/log"; done`,
    "exit 0",
  ].join("\n")
  const jobs = places.flatMap((to, i) =>
    whys[i] === "" ? [to, compilers[i], withAllowPanics(nish, ["bench/ui-frame/main.ts"]).join(" "), rss] : []
  )
  spawnSync("xargs", ["-P", "3", "-n", "4", "sh", "-c", script, font], {
    cwd: root,
    input: jobs.map((word) => `"${word}"\n`).join(""),
    encoding: "utf8",
    timeout: 300_000,
  })
  const read = (file) => (fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "")
  const measured = places.map((to, i) => {
    const [warm, long] = [WARM, LONG].map((frames) => {
      const line = /^draws (\d+) quads (\d+) nodes (\d+) boxes (\d+)\n$/.exec(
        read(path.join(to, `out-${frames}`))
      )
      const held = Number(read(path.join(to, `held-${frames}`)))
      if (line === null || !(held > 0)) {
        return null
      }
      const [, draws, quads, nodes, boxes] = line.map(Number)
      return { draws, quads, nodes, boxes, held }
    })
    const why =
      warm === null || long === null
        ? whys[i] || read(path.join(to, "log")).slice(-4000) || "no output"
        : undefined
    return { warm, long, why }
  })

  const [{ warm, long, why }] = measured
  check("ui-frame: the reference scene links and runs", why === undefined, why)
  if (why !== undefined) {
    return
  }
  const said = `${JSON.stringify(warm)}\n${JSON.stringify(long)}`
  check(
    `ui-frame: no frame of the reference scene takes more than ${MOST_DRAWS} draw calls`,
    long.draws >= 1 && long.draws <= MOST_DRAWS && long.boxes >= 2000,
    said
  )
  check(
    `ui-frame: after ${WARM} rounds of frames no list, quad table or signal graph grows`,
    long.held <= warm.held + SLACK_KB && long.nodes === warm.nodes,
    said
  )
  for (const [i, mutant] of MUTANTS.entries()) {
    const ran = measured[i + 1]
    fs.rmSync(places[i + 1], { recursive: true, force: true })
    check(
      `ui-frame: a mutant where ${mutant.what} fails`,
      ran.why === undefined && mutant.isBroken(ran.long, ran.warm),
      ran.why ?? `${JSON.stringify(ran.warm)}\n${JSON.stringify(ran.long)}`
    )
  }
}
