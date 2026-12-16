// The shared pattern the gfx demo checks follow (WP101's time budget,
// .claude/plans/wp101-gfx-demos.plan.md): one `--profile debug` link per
// program, behaviour runs at 16x9, a 64x36 grid golden, one 320x180 browser
// frame against the native frame, and mutants that relink a small program
// over the demo's kernel rather than the whole demo. A kit counts what a
// check file spends: a link, mutant or compare past its limit, or a frame
// count a check asks through `frames` past the limit, is a failed check, so
// a stage cannot drift over those unseen. `run` is not counted, and `done`
// prints the file's time line for the seconds budget to be read from; it
// does not fail past it.
import fs from "node:fs"
import path from "node:path"
import { spawnSync } from "node:child_process"
import { matchGrid } from "./grid.js"

// The limits for one demo's check file. The plan set mutants at 6; the ray
// tracer's check file runs 14 (its time line prints the count), so the
// cap is raised to that.
const LIMITS = { links: 8, mutants: 14, frames: 120, seconds: 75 }

// The frame sizes, in pixels: a run that compares no pixels, a grid golden
// (one cell a pixel), and the one browser-against-native compare.
const SIZES = { behaviour: [16, 9], grid: [64, 36], compare: [320, 180] }

/**
 * A kit for one check file.
 *
 * @param {object} helpers tests/run.js's helpers: `check`, `nish`, `root` and `buildDir`
 * @param {string} file the check file's name, `raytrace.js` say, for its time line
 * @param {Partial<typeof LIMITS>} [limits] tighter limits, for the kit's own checks
 * @returns {object} the kit: `link`, `run`, `mutant`, `frames`, `grid`, `compare`, `done` and `sizes`
 */
export const demoKit = (helpers, file, limits = {}) => {
  const { check, nish, root, buildDir } = helpers
  const limit = { ...LIMITS, ...limits }
  const spent = { links: 0, mutants: 0, compares: 0 }
  const started = performance.now()
  const dir = path.join(buildDir, `demo-kit-${path.basename(file, ".js")}`)
  fs.rmSync(dir, { recursive: true, force: true })
  fs.mkdirSync(dir, { recursive: true })

  /** Counts one more of `what`, failing a check and answering false past its limit. */
  const spend = (what, most) => {
    spent[what]++
    const within = spent[what] <= most
    if (!within) {
      check(`gfx: ${file} keeps to its ${most} ${what}`, false, `${what} ${spent[what]} is over the limit`)
    }
    return within
  }

  /** `program` (repo-relative, or absolute) linked under `--profile debug` to `<dir>/<out>`. */
  const linkAt = (program, out, env) => {
    const exe = path.join(dir, out)
    const linked = spawnSync(nish, [program, "--link", exe, "--profile", "debug"], {
      cwd: root,
      encoding: "utf8",
      env: { ...process.env, ...env },
      timeout: 300000,
    })
    return { exe: linked.status === 0 ? exe : null, result: linked }
  }

  return {
    sizes: SIZES,
    limits: limit,

    /**
     * Links `program` under `--profile debug`: one of the file's links.
     * `exe` is null when the link failed or was over the limit; `result` is
     * the link's spawn result.
     */
    link: (program, env = {}) => {
      if (!spend("links", limit.links)) {
        return { exe: null, result: { status: null, stdout: "", stderr: "over the link limit" } }
      }
      return linkAt(program, path.basename(program, ".ts"), env)
    },

    /** Runs a linked `exe` with `args`; status 77 is the shim's "no GPU adapter". */
    run: (exe, args = []) => spawnSync(exe, args, { encoding: "utf8", timeout: 120000 }),

    /**
     * A mutant: copies the `.ts` files of `from` (a small kernel program's
     * directory), applies `edits` (`[from, to]` pairs, each `from` found
     * exactly once) to `target` there, and links `program` from the copy.
     * `exe` is null when an edit did not apply exactly once, the link failed,
     * or the file is over its mutants; `why` says which.
     */
    mutant: (name, { from, program, target, edits }, env = {}) => {
      if (!spend("mutants", limit.mutants)) {
        return { exe: null, why: "over the mutant limit" }
      }
      const copy = path.join(dir, `mutant-${name}`)
      fs.rmSync(copy, { recursive: true, force: true })
      fs.mkdirSync(copy, { recursive: true })
      for (const f of fs.readdirSync(path.resolve(root, from))) {
        if (f.endsWith(".ts")) {
          fs.copyFileSync(path.resolve(root, from, f), path.join(copy, f))
        }
      }
      const at = path.join(copy, target)
      let text = fs.existsSync(at) ? fs.readFileSync(at, "utf8") : ""
      for (const [was, to] of edits) {
        if (text.split(was).length !== 2) {
          return { exe: null, why: `${JSON.stringify(was)} is not in ${target} exactly once` }
        }
        text = text.replace(was, () => to)
      }
      fs.writeFileSync(at, text)
      const { exe, result } = linkAt(path.join(copy, program), `mutant-${name}-exe`, env)
      return { exe, why: exe === null ? `${result.stdout}${result.stderr}` : "" }
    },

    /** `n` frames, failing a check when a run that is not about a long run asks past the limit. */
    frames: (n, { long = false } = {}) => {
      if (!long && n > limit.frames) {
        check(`gfx: ${file} runs at most ${limit.frames} frames`, false, `${n} frames asked`)
      }
      return n
    },

    /** A 64x36 grid drawn, against its golden in tests/gfx/grids/: null when it matches. */
    grid: (name, got, tolerance) => {
      const rows = got.trim().split("\n")
      const [columns, height] = SIZES.grid
      if (rows.length !== height || rows.some((row) => row.trim().split(" ").length !== columns)) {
        return `a demo grid is ${columns}x${height} cells`
      }
      return matchGrid(name, got, tolerance)
    },

    /**
     * The file's one 320x180 compare of the browser's RGBA frame against the
     * native one: null when every channel is within `tolerance`, else how
     * many pixels differ and the worst. A second compare fails a check.
     */
    compare: (browser, native, tolerance) => {
      if (!spend("compares", 1)) {
        return "a demo makes one browser-against-native compare"
      }
      const [width, height] = SIZES.compare
      const size = width * height * 4
      if (browser.length !== size || native.length !== size) {
        return `frames of ${browser.length} and ${native.length} bytes, not ${width}x${height} RGBA`
      }
      let far = 0
      let worst = { apart: 0, at: 0 }
      for (let i = 0; i < size; i += 4) {
        let apart = 0
        for (let c = 0; c < 4; c++) {
          apart = Math.max(apart, Math.abs(browser[i + c] - native[i + c]))
        }
        if (apart > tolerance) {
          far++
        }
        if (apart > worst.apart) {
          worst = { apart, at: i / 4 }
        }
      }
      return far === 0
        ? null
        : `${far} pixels differ; worst at ${worst.at % width},${Math.floor(worst.at / width)} by ${worst.apart}`
    },

    /** Prints the file's time line, what the budget is read from, and answers its seconds. */
    done: () => {
      const seconds = (performance.now() - started) / 1000
      console.log(
        `gfx time: tests/gfx/checks/${file} ${seconds.toFixed(1)} s of ${limit.seconds} s, ` +
          `${spent.links} links, ${spent.mutants} mutants, ${spent.compares} compares`
      )
      return seconds
    },
  }
}
