// A child process of the bench, spoken to one message at a time over IPC. A
// child that reports an error or exits while an answer is owed ends the bench.
import { fork } from "node:child_process"
import { once } from "node:events"
import path from "node:path"

/**
 * Starts `file` of this directory. `next` waits for one message, `ask` sends
 * one and waits for its answer, and `stop` resolves when the child has exited.
 */
export const childOf = (file, args, execArgv = []) => {
  const env = { ...process.env, NODE_ENV: "production" }
  const proc = fork(path.join(import.meta.dirname, file), args, { env, execArgv })
  const fail = (msg) => {
    console.error(`bench/vite-route/${file} ${args.join(" ")}: ${msg}`)
    process.exit(2)
  }
  const next = () =>
    new Promise((resolve) => {
      const gone = (code) => fail(`exited ${code}`)
      proc.once("exit", gone)
      proc.once("message", (m) => {
        proc.off("exit", gone)
        if (m.error !== undefined) {
          fail(m.error)
        }
        resolve(m)
      })
    })
  const ask = (m) => {
    const answer = next()
    proc.send(m)
    return answer
  }
  const stop = async () => {
    const exited = once(proc, "exit")
    proc.disconnect()
    await exited
  }
  return { next, ask, stop }
}
