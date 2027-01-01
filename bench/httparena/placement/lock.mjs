// Lets one run.mjs measure at a time in a network namespace, which for the
// host networking HttpArena uses is the machine. Two would share its CPUs, its
// ports and HttpArena's container names, and each would remove the other's
// containers.
import net from "node:net"

export const LOCK = "nish-httparena-placement"

/**
 * Whether this process now holds `name`, until it exits. The name is a Linux
 * abstract socket, so the kernel frees it however the process ends and no
 * stale lock file can keep the next run out.
 */
export const takeLock = (name) =>
  new Promise((resolve, reject) => {
    const server = net.createServer((socket) => socket.destroy())
    server.once("error", (error) => (error.code === "EADDRINUSE" ? resolve(false) : reject(error)))
    server.listen(`\0${name}`, () => {
      server.unref()
      resolve(true)
    })
  })
