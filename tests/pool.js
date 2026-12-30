#!/usr/bin/env node
/**
 * The two things a parallel runner in this tree needs: a bounded worker pool
 * that keeps the input order, and `spawn` shaped like a promise.
 *
 * **Order is the whole point, not a nicety.** Every runner here ends in a
 * summary and names the files that failed, and a runner whose output depended
 * on which child finished first would report the same corpus differently from
 * one run to the next -- a failure that moves is a failure nobody bisects. So
 * `pool` writes each result into the slot its input came from and the caller
 * walks the results in input order: N jobs print exactly what one job printed.
 *
 * That is also what makes the width safe to change. `--jobs 1` is the
 * sequential runner these oracles used to be, and is the first thing to reach
 * for when a parallel run says something surprising.
 *
 * `pool` was `tests/differential/lib.js`'s first, and that module still
 * re-exports it for the runners that import it from there.
 */
import { spawn } from "node:child_process"
import os from "node:os"

/**
 * The memory one job is allowed: a compile of one of the compiler's own
 * `src/` files, which takes the whole compiler's module graph, peaks at about
 * 2.2 GB (`src/features/parallel/emit.ts`, 0.67), and the arena gives none of it back
 * before the process ends.
 */
const JOB_BYTES = 3 * 1024 ** 3

/**
 * How many jobs a machine is given, capped at 8 and by memory: these jobs are
 * whole compilers holding a module graph each, so the ceiling is one per
 * {@link JOB_BYTES} rather than one per core.
 *
 * A machine someone works at gives half its cores and half its memory. A
 * 32-thread machine with 60 GB running one compile per core was OOM-killed (31
 * compilers at 1.5 to 2.3 GB each), and the kernel took the desktop with it;
 * the other half leaves it, and whatever else runs on it, room to stay up. A
 * machine GitHub hosts runs one job and is thrown away, so it gives all of both.
 *
 * @param {{ cores: number, memory: number, hosted: boolean }} machine its
 *   cores, its memory in bytes, and whether it is one GitHub hosts
 * @returns {number} at least 1
 */
export const jobsOn = ({ cores, memory, hosted }) => {
  const share = hosted ? 1 : 2
  return Math.max(1, Math.min(8, Math.floor(cores / share), Math.floor(memory / share / JOB_BYTES)))
}

/**
 * Whether GitHub hosts the machine: a runner somebody hosts themselves sets
 * `GITHUB_ACTIONS` too, and may well be a desk.
 */
export const isHosted = (env) => env.GITHUB_ACTIONS === "true" && env.RUNNER_ENVIRONMENT === "github-hosted"

/** What {@link jobsOn} gives this machine. */
export const defaultJobs = () =>
  jobsOn({
    cores: os.availableParallelism?.() ?? (os.cpus().length || 2),
    memory: os.totalmem(),
    hosted: isHosted(process.env),
  })

/** Read `--jobs N` out of an argv, falling back to {@link defaultJobs}. */
export const jobsFrom = (argv) => {
  const i = argv.indexOf("--jobs")
  if (i < 0) {
    return defaultJobs()
  }
  const n = Number(argv[i + 1])
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : defaultJobs()
}

/** Run `fn` over `items` with at most `n` in flight; results keep the input order. */
export const pool = async (items, n, fn) => {
  const results = new Array(items.length)
  let next = 0
  const worker = async () => {
    while (next < items.length) {
      const i = next++
      results[i] = await fn(items[i], i)
    }
  }
  await Promise.all(Array.from({ length: Math.max(1, Math.min(n, items.length)) }, worker))
  return results
}

/**
 * {@link pool} for a runner that prints: `say` is given each result in input
 * order, as soon as it and every one before it are done, so the log moves while
 * the work runs and a slow item is still named where it sits.
 */
export const poolInOrder = async (items, n, fn, say) => {
  const done = new Map()
  let said = 0
  await pool(items, n, async (item, at) => {
    done.set(at, await fn(item, at))
    while (done.has(said)) {
      say(done.get(said), items[said])
      done.delete(said)
      said++
    }
  })
}

/**
 * `spawn` as a promise, shaped like `spawnSync` so a sequential runner becomes
 * a parallel one by adding `await`: same options, same `{ status, signal,
 * stdout, stderr }`, and `encoding: "utf8"` to get strings instead of buffers.
 *
 * It never rejects. A child that cannot be spawned resolves with a null status
 * and the reason on stderr, which is what `spawnSync` reports too, so a caller
 * testing `status !== 0` keeps working either way.
 */
export const run = (cmd, args, opts = {}) => {
  const { encoding, ...spawnOpts } = opts
  return new Promise((resolve) => {
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], ...spawnOpts })
    const out = []
    const err = []
    child.stdout.on("data", (d) => out.push(d))
    child.stderr.on("data", (d) => err.push(d))
    const decode = (chunks) => {
      const buf = Buffer.concat(chunks)
      return encoding === "utf8" ? buf.toString("utf8") : buf
    }
    child.on("close", (status, signal) => {
      resolve({ status, signal, stdout: decode(out), stderr: decode(err) })
    })
    child.on("error", (e) => {
      resolve({ status: null, signal: null, stdout: decode(out), stderr: decode([Buffer.from(String(e))]) })
    })
  })
}
